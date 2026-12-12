import { SITE_CONFIG } from '../config/site.js';
import { getShopifyContext } from '../config/i18n.js';

/**
 * Frontend Shopify service — talks to our Vercel serverless proxy (`/api/shopify`)
 * so no Shopify store domain or API tokens are exposed in client-side code or Git.
 */
export function isShopifyConfigured() {
  return Boolean(SITE_CONFIG.shopify?.enabled && SITE_CONFIG.shopify?.apiEndpoint);
}

async function callShopifyProxy(payload) {
  const response = await fetch(SITE_CONFIG.shopify.apiEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    let message = `Shopify proxy error (${response.status})`;
    try {
      const errData = await response.json();
      if (errData?.error) message = errData.error;
    } catch {
      // Non-JSON error (e.g. local static server without Vercel serverless runtime)
    }
    throw new Error(message);
  }

  return response.json();
}

/**
 * Fetches published products from Shopify via `/api/shopify` using the active
 * language (`EN`/`AR`) and market country (`AE`/`US`) context.
 */
export async function fetchShopifyProducts(limit = 24, context = getShopifyContext(), after = null) {
  if (!isShopifyConfigured()) {
    return { products: [], pageInfo: { hasNextPage: false, endCursor: null } };
  }

  const data = await callShopifyProxy({
    action: 'products',
    limit,
    after,
    language: context.language,
    country: context.country
  });
  const edges = Array.isArray(data?.edges) ? data.edges : [];
  const pageInfo = data?.pageInfo;
  if (
    typeof pageInfo?.hasNextPage !== 'boolean' ||
    (pageInfo.hasNextPage && typeof pageInfo.endCursor !== 'string')
  ) {
    throw new Error('Shopify returned invalid product pagination data.');
  }

  const products = edges.map(({ node }) => {
    const variantNodes = (node.variants?.edges || []).map((e) => e.node);
    const firstVariant = variantNodes[0] || null;
    const primaryOption = (node.options || []).find(
      (opt) => opt.name && opt.name.toLowerCase() !== 'title'
    );

    const variantMap = {};
    variantNodes.forEach((v) => {
      const optValue = primaryOption
        ? v.selectedOptions?.find((o) => o.name === primaryOption.name)?.value || v.title
        : v.title;

      variantMap[optValue] = {
        id: v.id,
        price: parseFloat(v.price?.amount || '0'),
        currencyCode: v.price?.currencyCode || SITE_CONFIG.currency,
        availableForSale: Boolean(v.availableForSale),
        imageUrl: v.image?.url || null
      };
    });

    const variants = primaryOption ? primaryOption.values : [];
    const tags = Array.isArray(node.tags) ? node.tags : [];
    const lowerTags = tags.map((t) => t.toLowerCase());
    const isVault = lowerTags.includes('vault') || lowerTags.includes('rare-gems');
    const images = (node.images?.edges || [])
      .map(({ node: image }) => ({
        url: image.url,
        altText: image.altText || node.title
      }))
      .filter((image) => image.url);

    return {
      shopifyId: node.id,
      handle: node.handle,
      title: node.title,
      description: node.description || '',
      badge: node.productType || (isVault ? 'Rare Gem' : 'Natural diamonds'),
      storefront: isVault ? 'vault' : 'boutique',
      availableForSale: Boolean(node.availableForSale),
      price: firstVariant ? parseFloat(firstVariant.price?.amount || '0') : 0,
      currencyCode: firstVariant?.price?.currencyCode || SITE_CONFIG.currency,
      isLiveCurrency: true,
      imageUrl: node.featuredImage?.url || null,
      imageAlt: node.featuredImage?.altText || node.title,
      images,
      variantLabel: primaryOption ? primaryOption.name : null,
      variants,
      variantMap,
      defaultVariantId: firstVariant?.id || null,
      tags
    };
  });

  return { products, pageInfo };
}

/**
 * Creates a hosted Shopify Checkout URL via `/api/shopify`.
 * @param {Array<{ merchandiseId: string, quantity: number }>} lines
 */
export async function createShopifyCheckout(lines, context = getShopifyContext()) {
  if (!isShopifyConfigured()) {
    throw new Error('Shopify checkout is not enabled.');
  }
  if (!Array.isArray(lines) || !lines.length) {
    throw new Error('No items to checkout.');
  }

  return callShopifyProxy({
    action: 'checkout',
    lines,
    language: context.language,
    country: context.country
  });
}
