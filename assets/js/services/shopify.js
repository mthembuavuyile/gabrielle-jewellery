import { SITE_CONFIG } from '../config/site.js';

/**
 * Shopify Storefront API client (GraphQL, zero-dependency).
 * Fetches live products/variants and creates hosted Shopify checkouts via Cart API.
 */
export function isShopifyConfigured() {
  const cfg = SITE_CONFIG.shopify;
  return Boolean(cfg?.enabled && cfg?.storeDomain && cfg?.storefrontAccessToken);
}

async function shopifyFetch(query, variables = {}) {
  const { storeDomain, storefrontAccessToken, apiVersion } = SITE_CONFIG.shopify;
  const endpoint = `https://${storeDomain}/api/${apiVersion || '2025-01'}/graphql.json`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': storefrontAccessToken
    },
    body: JSON.stringify({ query, variables })
  });

  if (!response.ok) {
    throw new Error(`Shopify Storefront API error (${response.status})`);
  }

  const json = await response.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join('; '));
  }
  return json.data;
}

const PRODUCTS_QUERY = `
  query GetCatalogProducts($first: Int!) {
    products(first: $first) {
      edges {
        node {
          id
          handle
          title
          description
          productType
          tags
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
    }
  }
`;

const CART_CREATE_MUTATION = `
  mutation CreateCheckoutCart($lines: [CartLineInput!]!) {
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

/**
 * Fetches published products from Shopify and normalizes them for the local store.
 */
export async function fetchShopifyProducts(limit = 50) {
  if (!isShopifyConfigured()) return [];

  const data = await shopifyFetch(PRODUCTS_QUERY, { first: limit });
  const edges = data?.products?.edges || [];

  return edges.map(({ node }) => {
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

    return {
      shopifyId: node.id,
      handle: node.handle,
      title: node.title,
      description: node.description || '',
      badge: node.productType || (isVault ? 'Rare Gem' : 'Natural diamonds'),
      storefront: isVault ? 'vault' : 'boutique',
      price: firstVariant ? parseFloat(firstVariant.price?.amount || '0') : 0,
      imageUrl: node.featuredImage?.url || null,
      imageAlt: node.featuredImage?.altText || node.title,
      variantLabel: primaryOption ? primaryOption.name : null,
      variants,
      variantMap,
      defaultVariantId: firstVariant?.id || null,
      tags
    };
  });
}

/**
 * Creates a Shopify Cart with the given line items and returns its hosted checkoutUrl.
 * @param {Array<{ merchandiseId: string, quantity: number }>} lines
 */
export async function createShopifyCheckout(lines) {
  if (!isShopifyConfigured()) {
    throw new Error('Shopify Storefront API is not configured.');
  }
  if (!Array.isArray(lines) || !lines.length) {
    throw new Error('No items to checkout.');
  }

  const data = await shopifyFetch(CART_CREATE_MUTATION, { lines });
  const payload = data?.cartCreate;
  if (payload?.userErrors?.length) {
    throw new Error(payload.userErrors.map((e) => e.message).join('; '));
  }
  if (!payload?.cart?.checkoutUrl) {
    throw new Error('Shopify did not return a checkout URL.');
  }

  return {
    cartId: payload.cart.id,
    checkoutUrl: payload.cart.checkoutUrl
  };
}
