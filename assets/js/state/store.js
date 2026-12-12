import { SITE_CONFIG } from '../config/site.js';
import { getCurrency } from '../config/i18n.js';
import { convertDisplayAmount } from '../utils/format.js';

const ALL_PRODUCTS = [];

/**
 * Centralized application state for live Shopify products, selected variants,
 * catalogue sync status (`loading` | `ready` | `error`), and persistent cart items.
 */
let catalogStatus = 'loading';
let catalogError = null;

const selectedState = {};
function ensureSelectedState(product) {
  const availableVariant =
    product.variants?.find((v) => product.shopifyVariantMap?.[v]?.availableForSale !== false) ||
    product.variants?.[0] ||
    null;

  if (!selectedState[product.id]) {
    selectedState[product.id] = {
      variant: availableVariant,
      view: product.views?.[0] || availableVariant || 'default'
    };
  }
}

let cart = loadCart();
const cartListeners = new Set();
const catalogListeners = new Set();

function loadCart() {
  try {
    const raw = localStorage.getItem(SITE_CONFIG.cartStorageKey);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistCart() {
  try {
    localStorage.setItem(SITE_CONFIG.cartStorageKey, JSON.stringify(cart));
  } catch {
    // Storage unavailable (e.g. private browsing quota)
  }
  cartListeners.forEach((listener) => listener(cart));
}

function notifyCatalog() {
  catalogListeners.forEach((listener) => listener(ALL_PRODUCTS, catalogStatus));
}

export function subscribeCart(listener) {
  cartListeners.add(listener);
  return () => cartListeners.delete(listener);
}

export function subscribeCatalog(listener) {
  catalogListeners.add(listener);
  return () => catalogListeners.delete(listener);
}

export function getCatalogStatus() {
  return { status: catalogStatus, error: catalogError };
}

export function setCatalogStatus(status, error = null) {
  catalogStatus = status;
  catalogError = error;
  notifyCatalog();
}

/**
 * Replaces or appends a Shopify product page and reconciles cart items when the
 * complete catalogue has been loaded. No hardcoded product fallbacks are used.
 */
export function syncShopifyProducts(shopifyProducts, { append = false, complete = true } = {}) {
  if (!Array.isArray(shopifyProducts)) return;

  const synced = shopifyProducts.map((sp) => {
    const variants = Array.isArray(sp.variants) ? sp.variants : [];
    const product = {
      id: sp.handle,
      storefront: sp.storefront,
      badge: sp.badge,
      title: sp.title,
      description: sp.description,
      availableForSale: Boolean(sp.availableForSale),
      price: sp.price,
      currencyCode: sp.currencyCode || SITE_CONFIG.currency,
      isLiveCurrency: Boolean(sp.isLiveCurrency),
      imageUrl: sp.imageUrl,
      imageAlt: sp.imageAlt,
      images: Array.isArray(sp.images) && sp.images.length
        ? sp.images
        : sp.imageUrl
          ? [{ url: sp.imageUrl, altText: sp.imageAlt || sp.title }]
          : [],
      variantLabel: sp.variantLabel,
      variants,
      views: [...variants],
      shopifyId: sp.shopifyId,
      shopifyHandle: sp.handle,
      shopifyVariantMap: sp.variantMap,
      defaultShopifyVariantId: sp.defaultVariantId,
      tags: Array.isArray(sp.tags) ? sp.tags : []
    };

    ensureSelectedState(product);
    const sel = selectedState[product.id];
    if (sel && variants.length && !variants.includes(sel.variant)) {
      const nextVar =
        variants.find((v) => sp.variantMap?.[v]?.availableForSale !== false) || variants[0];
      sel.variant = nextVar;
      sel.view = nextVar;
    }
    return product;
  });

  const productsById = new Map(append ? ALL_PRODUCTS.map((product) => [product.id, product]) : []);
  synced.forEach((product) => productsById.set(product.id, product));
  ALL_PRODUCTS.length = 0;
  ALL_PRODUCTS.push(...productsById.values());

  // Sync cart items with live Shopify inventory: prune deleted/sold-out items and refresh prices/titles
  const prevLen = cart.length;
  let cartChanged = false;
  cart = cart.filter((item) => {
    const product = getProductById(item.id);
    if (!product) {
      return !complete;
    }
    if (!isVariantAvailable(product, item.variant)) {
      return false;
    }
    const shopifyVariantId =
      product.shopifyVariantMap?.[item.variant]?.id || product.defaultShopifyVariantId;
    const livePrice = getVariantPrice(product, item.variant);
    const liveImg = getProductImageUrl(product, item.variant);
    if (
      livePrice !== item.price ||
      product.title !== item.title ||
      Boolean(product.isLiveCurrency) !== Boolean(item.isLiveCurrency) ||
      product.currencyCode !== item.currencyCode ||
      liveImg !== item.imageUrl
    ) {
      item.price = livePrice;
      item.title = product.title;
      item.isLiveCurrency = Boolean(product.isLiveCurrency);
      item.currencyCode = product.currencyCode;
      item.imageUrl = liveImg;
      cartChanged = true;
    }
    if (shopifyVariantId && item.shopifyVariantId !== shopifyVariantId) {
      item.shopifyVariantId = shopifyVariantId;
      cartChanged = true;
    }
    return true;
  });

  if (cart.length !== prevLen || cartChanged) {
    persistCart();
  }

  catalogStatus = 'ready';
  catalogError = null;
  notifyCatalog();
}

export function getAllProducts() {
  return ALL_PRODUCTS;
}

export function getCatalogProducts(catalogType = 'boutique') {
  if (catalogType === 'all') return ALL_PRODUCTS;
  return ALL_PRODUCTS.filter((p) => (p.storefront || 'boutique') === catalogType);
}

export function getProductById(productId) {
  return ALL_PRODUCTS.find((p) => p.id === productId) || null;
}

export function isVariantAvailable(product, variantName = null) {
  if (!product) return false;
  if (variantName && product.shopifyVariantMap?.[variantName]) {
    return Boolean(product.shopifyVariantMap[variantName].availableForSale);
  }
  const variants = Object.values(product.shopifyVariantMap || {});
  if (variants.length) {
    return variants.some((v) => Boolean(v.availableForSale));
  }
  return Boolean(product.availableForSale);
}

export function isProductAvailable(product) {
  if (!product) return false;
  const variants = Object.values(product.shopifyVariantMap || {});
  if (variants.length) {
    return variants.some((v) => Boolean(v.availableForSale));
  }
  return Boolean(product.availableForSale);
}

export function getProductImageUrl(product, variantName = null) {
  if (!product) return null;
  if (variantName && product.shopifyVariantMap?.[variantName]?.imageUrl) {
    return product.shopifyVariantMap[variantName].imageUrl;
  }
  return product.imageUrl || null;
}

export function getVariantPrice(product, variantName = null) {
  if (!product) return 0;
  if (variantName && product.shopifyVariantMap?.[variantName]?.price > 0) {
    return product.shopifyVariantMap[variantName].price;
  }
  return product.price;
}

export function getShopifyVariantId(productId, variantName = null) {
  const product = getProductById(productId);
  if (!product) return null;
  if (variantName && product.shopifyVariantMap?.[variantName]?.id) {
    return product.shopifyVariantMap[variantName].id;
  }
  return product.defaultShopifyVariantId || null;
}

export function getProductSelection(productId) {
  return selectedState[productId] || { variant: null, view: 'default' };
}

export function selectProductVariant(productId, variant) {
  const state = selectedState[productId];
  if (!state) return;
  state.variant = variant;
  state.view = variant;
}

export function toggleProductWornView(productId) {
  const state = selectedState[productId];
  if (!state) return;
  state.view = state.view === 'Worn view' ? state.variant || 'default' : 'Worn view';
}

export function getCart() {
  return cart;
}

export function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

export function getProductDisplay(product) {
  if (!product) return null;
  return {
    badge: product.badge,
    title: product.title,
    description: product.description,
    variantLabel: product.variantLabel,
    variantDisplayMap: null
  };
}

export function getVariantDisplayName(product, variant) {
  return variant || '';
}

export function getPriceFormatOptions(product) {
  const activeCurrency = getCurrency();
  const isLiveCurrency = Boolean(
    product?.isLiveCurrency && product?.currencyCode && product.currencyCode === activeCurrency
  );
  return { currency: activeCurrency, isLiveCurrency };
}

export function getCartSubtotal() {
  const activeCurrency = getCurrency();
  return cart.reduce((sum, item) => {
    const product = getProductById(item.id);
    const liveCurrencyMatch = Boolean(
      (product?.isLiveCurrency && product?.currencyCode === activeCurrency) ||
        (item.isLiveCurrency && item.currencyCode === activeCurrency)
    );
    const unit = convertDisplayAmount(item.price, {
      currency: activeCurrency,
      isLiveCurrency: liveCurrencyMatch
    });
    return sum + unit * item.qty;
  }, 0);
}

export function addToCart(productId) {
  const product = ALL_PRODUCTS.find((p) => p.id === productId);
  if (!product) return null;

  const variant = selectedState[productId]?.variant ?? null;
  if (!isVariantAvailable(product, variant)) return null;

  const price = getVariantPrice(product, variant);
  const imageUrl = getProductImageUrl(product, variant);
  const shopifyVariantId =
    product.shopifyVariantMap?.[variant]?.id || product.defaultShopifyVariantId || null;
  const key = `${productId}__${variant || 'default'}`;
  const existing = cart.find((item) => item.key === key);

  if (existing) {
    existing.qty += 1;
    existing.price = price;
    existing.title = product.title;
    existing.imageUrl = imageUrl;
    existing.isLiveCurrency = Boolean(product.isLiveCurrency);
    existing.currencyCode = product.currencyCode || SITE_CONFIG.currency;
    existing.shopifyVariantId = shopifyVariantId;
  } else {
    cart.push({
      key,
      id: product.id,
      title: product.title,
      variant,
      variantLabel: product.variantLabel,
      price,
      imageUrl,
      shopifyVariantId,
      isLiveCurrency: Boolean(product.isLiveCurrency),
      currencyCode: product.currencyCode || SITE_CONFIG.currency,
      qty: 1
    });
  }

  persistCart();
  return { product, variant };
}

export function updateCartItemQty(key, delta) {
  const idx = cart.findIndex((item) => item.key === key);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) {
    cart.splice(idx, 1);
  }
  persistCart();
}

export function removeCartItem(key) {
  const idx = cart.findIndex((item) => item.key === key);
  if (idx === -1) return;
  cart.splice(idx, 1);
  persistCart();
}

export function clearCart() {
  cart = [];
  persistCart();
}
