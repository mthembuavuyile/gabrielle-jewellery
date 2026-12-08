import { getLocale } from '../config/i18n.js';

/**
 * Shopify-compatible product URL generation and route parsing helpers.
 * Uses canonical `/products/<handle>` (EN) and `/ar/products/<handle>` (AR)
 * paths in production (via Vercel rewrites) and `product.html?handle=<handle>`
 * on local static servers that do not apply rewrite rules.
 */

export function slugifyHandle(value = '') {
  return String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getProductHandle(product) {
  if (!product) return '';
  return product.shopifyHandle || product.id || slugifyHandle(product.title);
}

export function extractShopifyVariantId(gid) {
  if (typeof gid !== 'string') return null;
  const match = gid.match(/ProductVariant\/(\d+)$/);
  return match ? match[1] : null;
}

export function getVariantQueryValue(product, variant) {
  if (!product || !variant) return null;
  const gid = product.shopifyVariantMap?.[variant]?.id;
  return extractShopifyVariantId(gid) || variant;
}

function isLocalStaticHost() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.protocol === 'file:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
}

export function getProductUrl(
  product,
  variant = null,
  { absolute = false, forcePretty = false, locale = getLocale() } = {}
) {
  const handle = getProductHandle(product);
  if (!handle) return locale === 'ar' ? '/ar#shop' : '/index.html#shop';

  const encodedHandle = encodeURIComponent(handle);
  const useStaticQuery = !forcePretty && isLocalStaticHost();
  const params = new URLSearchParams();

  if (useStaticQuery) {
    params.set('handle', handle);
    if (locale === 'ar') {
      params.set('lang', 'ar');
    }
  }

  if (variant) {
    const variantParam = getVariantQueryValue(product, variant);
    if (variantParam) params.set('variant', variantParam);
  }

  const localePrefix = locale === 'ar' ? '/ar' : '';
  const basePath = useStaticQuery
    ? window.location.protocol === 'file:'
      ? 'product.html'
      : '/product.html'
    : `${localePrefix}/products/${encodedHandle}`;

  const query = params.toString();
  const relativeUrl = query ? `${basePath}?${query}` : basePath;

  if (absolute && typeof window !== 'undefined' && window.location.origin && window.location.origin !== 'null') {
    return `${window.location.origin}${relativeUrl.startsWith('/') ? relativeUrl : `/${relativeUrl}`}`;
  }

  return relativeUrl;
}

export function parseProductRoute(loc = typeof window !== 'undefined' ? window.location : null) {
  if (!loc) return { handle: '', variantParam: '' };

  const params = new URLSearchParams(loc.search || '');
  const pathMatch = (loc.pathname || '').match(/\/products\/([^/?#]+)\/?$/i);
  const pathHandle = pathMatch ? decodeURIComponent(pathMatch[1]) : '';
  const queryHandle = (params.get('handle') || params.get('product') || '').trim();

  return {
    handle: pathHandle || queryHandle,
    variantParam: (params.get('variant') || '').trim()
  };
}

export function resolveVariantFromParam(product, variantParam) {
  if (!product || !variantParam || !Array.isArray(product.variants) || !product.variants.length) {
    return null;
  }

  const normalized = variantParam.trim().toLowerCase();
  const byName = product.variants.find((v) => v.toLowerCase() === normalized);
  if (byName) return byName;

  const byShopifyId = product.variants.find((v) => {
    const gid = product.shopifyVariantMap?.[v]?.id;
    const numericId = extractShopifyVariantId(gid);
    return numericId === variantParam.trim() || gid === variantParam.trim();
  });

  return byShopifyId || null;
}
