#!/usr/bin/env python3
"""Local development server for Maison Gabriella Jewellery.

Serves static assets with Vercel-compatible clean URLs, custom 404.html handling,
and the `/api/shopify` Storefront API proxy using credentials from `.env.local`.
"""

from __future__ import annotations

import argparse
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
import os
from pathlib import Path
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parent

ALLOWED_LANGUAGES = {"EN", "AR"}
ALLOWED_COUNTRIES = {"AE", "US"}

PRODUCTS_QUERY = """
  query GetCatalogProducts($first: Int!, $after: String, $country: CountryCode!, $language: LanguageCode!)
  @inContext(country: $country, language: $language) {
    products(first: $first, after: $after) {
      edges {
        cursor
        node {
          id
          handle
          title
          description
          productType
          tags
          availableForSale
          featuredImage {
            url
            altText
          }
          options {
            name
            values
          }
          variants(first: 25) {
            edges {
              node {
                id
                title
                availableForSale
                price {
                  amount
                  currencyCode
                }
                selectedOptions {
                  name
                  value
                }
                image {
                  url
                  altText
                }
              }
            }
          }
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
"""

CART_CREATE_MUTATION = """
  mutation CreateCheckoutCart($lines: [CartLineInput!]!, $country: CountryCode!, $language: LanguageCode!)
  @inContext(country: $country, language: $language) {
    cartCreate(input: { lines: $lines }) {
      cart {
        id
        checkoutUrl
      }
      userErrors {
        field
        message
      }
    }
  }
"""


def load_env_files() -> None:
    """Load `.env` and `.env.local` without overriding existing environment vars."""
    initial_keys = set(os.environ.keys())
    for filename in (".env", ".env.local"):
        env_path = ROOT / filename
        if not env_path.is_file():
            continue
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in initial_keys:
                os.environ[key] = value


def resolve_context(body: dict) -> dict[str, str]:
    raw_lang = str(body.get("language") or "EN").strip().upper()
    raw_country = str(body.get("country") or "AE").strip().upper()
    return {
        "language": raw_lang if raw_lang in ALLOWED_LANGUAGES else "EN",
        "country": raw_country if raw_country in ALLOWED_COUNTRIES else "AE",
    }


def shopify_graphql(query: str, variables: dict) -> dict:
    domain = (
        os.environ.get("SHOPIFY_STORE_DOMAIN", "")
        .strip()
        .removeprefix("https://")
        .removeprefix("http://")
        .rstrip("/")
    )
    token = os.environ.get("SHOPIFY_STOREFRONT_TOKEN", "").strip()
    api_version = os.environ.get("SHOPIFY_API_VERSION", "2025-01").strip() or "2025-01"

    if not domain or not token:
        raise RuntimeError("Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_STOREFRONT_TOKEN.")

    endpoint = f"https://{domain}/api/{api_version}/graphql.json"
    payload = json.dumps({"query": query, "variables": variables}).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=payload,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "X-Shopify-Storefront-Access-Token": token,
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"Shopify Storefront API responded with status {exc.code}") from exc

    if data.get("errors"):
        raise RuntimeError("; ".join(err.get("message", "Unknown error") for err in data["errors"]))

    return data.get("data") or {}


def is_hidden_segment(rel_parts: tuple[str, ...]) -> bool:
    return any(part.startswith(".") or part == "_other" for part in rel_parts)


def resolve_static_file(url_path: str) -> Path | None:
    clean = urllib.parse.unquote(url_path).split("?", 1)[0]
    if clean == "/":
        return ROOT / "index.html"

    if re.fullmatch(r"/products/[^/]+/?", clean):
        return ROOT / "product.html"

    rel = clean.lstrip("/")
    if not rel:
        return ROOT / "index.html"

    candidate = (ROOT / rel).resolve()
    try:
        rel_parts = candidate.relative_to(ROOT).parts
    except ValueError:
        return None

    if is_hidden_segment(rel_parts):
        return None

    if candidate.is_file():
        return candidate

    if not clean.endswith("/"):
        html_candidate = (ROOT / f"{rel}.html").resolve()
        try:
            html_parts = html_candidate.relative_to(ROOT).parts
        except ValueError:
            return None
        if not is_hidden_segment(html_parts) and html_candidate.is_file():
            return html_candidate

    return None


class MaisonRequestHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".svg": "image/svg+xml",
        ".json": "application/json; charset=utf-8",
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, status: int, payload: dict) -> None:
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def serve_file(self, file_path: Path, status: int = HTTPStatus.OK) -> None:
        data = file_path.read_bytes()
        ctype, _ = mimetypes.guess_type(str(file_path))
        if file_path.suffix in {".js", ".mjs"}:
            ctype = "application/javascript; charset=utf-8"
        elif file_path.suffix == ".css":
            ctype = "text/css; charset=utf-8"
        elif file_path.suffix == ".html":
            ctype = "text/html; charset=utf-8"
        elif file_path.suffix == ".svg":
            ctype = "image/svg+xml"
        elif not ctype:
            ctype = "application/octet-stream"

        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def do_GET(self) -> None:
        target = resolve_static_file(self.path)
        if target and target.is_file():
            self.serve_file(target, HTTPStatus.OK)
            return

        not_found = ROOT / "404.html"
        if not_found.is_file():
            self.serve_file(not_found, HTTPStatus.NOT_FOUND)
        else:
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")

    def do_HEAD(self) -> None:
        self.do_GET()

    def do_POST(self) -> None:
        clean_path = urllib.parse.unquote(self.path).split("?", 1)[0]
        if clean_path != "/api/shopify":
            self.send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(length) if length > 0 else b"{}"
            body = json.loads(raw_body.decode("utf-8") or "{}")
            action = body.get("action")
            context = resolve_context(body)

            if action == "products":
                limit = min(max(int(body.get("limit") or 24), 1), 100)
                after = body.get("after")
                if after is not None and (
                    not isinstance(after, str) or not after or len(after) > 2048
                ):
                    self.send_json(
                        HTTPStatus.BAD_REQUEST,
                        {"error": "Invalid product page cursor."},
                    )
                    return

                data = shopify_graphql(
                    PRODUCTS_QUERY,
                    {"first": limit, "after": after, **context},
                )
                products = data.get("products") or {}
                self.send_json(
                    HTTPStatus.OK,
                    {
                        "edges": products.get("edges") or [],
                        "pageInfo": products.get("pageInfo")
                        or {"hasNextPage": False, "endCursor": None},
                        "context": context,
                    },
                )
                return

            if action == "checkout":
                raw_lines = body.get("lines") if isinstance(body.get("lines"), list) else []
                lines = []
                for line in raw_lines:
                    if not isinstance(line, dict):
                        continue
                    merch_id = line.get("merchandiseId")
                    qty = line.get("quantity")
                    if (
                        isinstance(merch_id, str)
                        and merch_id.startswith("gid://shopify/ProductVariant/")
                        and isinstance(qty, int)
                        and qty > 0
                    ):
                        lines.append({"merchandiseId": merch_id, "quantity": min(qty, 50)})

                if not lines:
                    self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid or empty checkout line items."})
                    return

                data = shopify_graphql(CART_CREATE_MUTATION, {"lines": lines, **context})
                payload = data.get("cartCreate") or {}
                if payload.get("userErrors"):
                    msg = "; ".join(e.get("message", "") for e in payload["userErrors"])
                    self.send_json(HTTPStatus.BAD_REQUEST, {"error": msg})
                    return
                cart = payload.get("cart") or {}
                if not cart.get("checkoutUrl"):
                    self.send_json(HTTPStatus.BAD_GATEWAY, {"error": "Shopify did not return a checkout URL."})
                    return

                self.send_json(
                    HTTPStatus.OK,
                    {"cartId": cart.get("id"), "checkoutUrl": cart["checkoutUrl"]},
                )
                return

            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Unsupported action."})
        except Exception as exc:
            print(f"[api/shopify] {exc}", file=sys.stderr)
            self.send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": "Shopify request failed."})


def main() -> None:
    load_env_files()

    parser = argparse.ArgumentParser(description="Start Maison Gabriella Jewellery local server.")
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8000")), help="Port (default: 8000)")
    parser.add_argument("--open", action="store_true", help="Open the storefront in your default browser")
    args = parser.parse_args()

    server = ThreadingHTTPServer((args.host, args.port), MaisonRequestHandler)
    url = f"http://{args.host}:{args.port}"
    print(f"Maison Gabriella Jewellery running at {url}")
    print("Press Ctrl+C to stop.")

    if args.open:
        webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
