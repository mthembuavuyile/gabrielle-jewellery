/**
 * Vercel Serverless Function — Shopify Storefront API Proxy.
 * Keeps Shopify credentials in server-side environment variables and exposes
 * only two whitelisted operations: `products` (read catalogue) and `checkout` (create cart).
 */

const ALLOWED_LANGUAGES = new Set(['EN', 'AR']);
const ALLOWED_COUNTRIES = new Set(['AE', 'US']);

function resolveContext(body = {}) {
  const rawLang = typeof body.language === 'string' ? body.language.trim().toUpperCase() : 'EN';
  const rawCountry = typeof body.country === 'string' ? body.country.trim().toUpperCase() : 'AE';
  return {
    language: ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'EN',
    country: ALLOWED_COUNTRIES.has(rawCountry) ? rawCountry : 'AE'
  };
}

const PRODUCTS_QUERY = `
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
          images(first: 8) {
            edges {
              node {
                url
                altText
              }
            }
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
`;

const CART_CREATE_MUTATION = `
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
`;

async function shopifyGraphQL(query, variables = {}) {
  const storeDomain = (process.env.SHOPIFY_STORE_DOMAIN || '').trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const accessToken = (process.env.SHOPIFY_STOREFRONT_TOKEN || '').trim();
  const apiVersion = (process.env.SHOPIFY_API_VERSION || '2025-01').trim();

  if (!storeDomain || !accessToken) {
    throw new Error('Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_STOREFRONT_TOKEN environment variables.');
  }

  const endpoint = `https://${storeDomain}/api/${apiVersion}/graphql.json`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': accessToken
    },
    body: JSON.stringify({ query, variables })
  });

  if (!response.ok) {
    throw new Error(`Shopify Storefront API responded with status ${response.status}`);
  }

  const json = await response.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join('; '));
  }
  return json.data;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const { action } = body;

    const context = resolveContext(body);

    if (action === 'products') {
      const limit = Math.min(Math.max(Number(body.limit) || 24, 1), 100);
      if (
        body.after !== undefined &&
        body.after !== null &&
        (typeof body.after !== 'string' || !body.after || body.after.length > 2048)
      ) {
        return res.status(400).json({ error: 'Invalid product page cursor.' });
      }
      const data = await shopifyGraphQL(PRODUCTS_QUERY, {
        first: limit,
        after: body.after ?? null,
        ...context
      });
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        edges: data?.products?.edges || [],
        pageInfo: data?.products?.pageInfo || { hasNextPage: false, endCursor: null },
        context
      });
    }

    if (action === 'checkout') {
      const rawLines = Array.isArray(body.lines) ? body.lines : [];
      const lines = rawLines
        .filter(
          (l) =>
            typeof l?.merchandiseId === 'string' &&
            l.merchandiseId.startsWith('gid://shopify/ProductVariant/') &&
            Number.isInteger(Number(l.quantity)) &&
            Number(l.quantity) > 0
        )
        .map((l) => ({
          merchandiseId: l.merchandiseId,
          quantity: Math.min(Number(l.quantity), 50)
        }));

      if (!lines.length) {
        return res.status(400).json({ error: 'Invalid or empty checkout line items.' });
      }

      const data = await shopifyGraphQL(CART_CREATE_MUTATION, { lines, ...context });
      const payload = data?.cartCreate;
      if (payload?.userErrors?.length) {
        return res.status(400).json({ error: payload.userErrors.map((e) => e.message).join('; ') });
      }
      if (!payload?.cart?.checkoutUrl) {
        return res.status(502).json({ error: 'Shopify did not return a checkout URL.' });
      }

      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        cartId: payload.cart.id,
        checkoutUrl: payload.cart.checkoutUrl
      });
    }

    return res.status(400).json({ error: 'Unsupported action.' });
  } catch (err) {
    console.error('[api/shopify]', err.message);
    return res.status(500).json({ error: 'Shopify request failed.' });
  }
};
