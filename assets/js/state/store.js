import { SITE_CONFIG } from '../config/site.js';
import { getCurrency, getLocale } from '../config/i18n.js';
import { convertDisplayAmount } from '../utils/format.js';
import { PRODUCTS } from '../data/products.js';
import { VAULT_PRODUCTS } from '../data/vaultProducts.js';

const LOCAL_PRODUCTS = [...PRODUCTS, ...VAULT_PRODUCTS];
const ALL_PRODUCTS = [...LOCAL_PRODUCTS];

/**
 * Centralized application state for selected product variants/views
 * and persistent shopping cart items shared across both storefronts.
 */
const selectedState = {};
function ensureSelectedState(product) {
  if (!selectedState[product.id]) {
    selectedState[product.id] = {
      variant: product.variants?.[0] || null,
      view: product.views?.[0] || product.variants?.[0] || 'default'
    };
  }
}
ALL_PRODUCTS.forEach(ensureSelectedState);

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

export function subscribeCart(listener) {
  cartListeners.add(listener);
  return () => cartListeners.delete(listener);
}

export function subscribeCatalog(listener) {
  catalogListeners.add(listener);
  return () => catalogListeners.delete(listener);
}

/**
 * Replaces the active catalogue with live Shopify products so Shopify Admin is the
 * single source of truth (adds, edits, and deletions sync 1:1). Preserves custom
 * local artwork views (such as "Worn view") when handles match.
 */
export function syncShopifyProducts(shopifyProducts) {
  if (!Array.isArray(shopifyProducts)) return;

  const localById = new Map(LOCAL_PRODUCTS.map((p) => [p.id, p]));

  const synced = shopifyProducts.map((sp) => {
    const localMeta = localById.get(sp.handle);
    const hasWornView = localMeta?.views?.includes('Worn view');
    const views = sp.variants.length
      ? hasWornView
        ? [...sp.variants, 'Worn view']
        : [...sp.variants]
      : hasWornView
        ? ['Worn view']
        : [];

    const product = {
      id: sp.handle,
      storefront: sp.storefront,
      badge: sp.badge,
      title: sp.title,
      description: sp.description,
      price: sp.price,
      currencyCode: sp.currencyCode || SITE_CONFIG.currency,
      isLiveCurrency: Boolean(sp.isLiveCurrency),
      imageUrl: sp.imageUrl,
      imageAlt: sp.imageAlt,
      variantLabel: sp.variantLabel,
      variants: sp.variants,
      views,
      shopifyId: sp.shopifyId,
      shopifyHandle: sp.handle,
      shopifyVariantMap: sp.variantMap,
      defaultShopifyVariantId: sp.defaultVariantId
    };

    ensureSelectedState(product);
    const sel = selectedState[product.id];
    if (sel && sp.variants.length && !sp.variants.includes(sel.variant)) {
      sel.variant = sp.variants[0];
      sel.view = sp.variants[0];
    }
    return product;
  });

  ALL_PRODUCTS.length = 0;
  ALL_PRODUCTS.push(...synced);

  // Update prices and localized titles in existing cart items to reflect live Shopify context
  let cartChanged = false;
  cart.forEach((item) => {
    const product = getProductById(item.id);
    if (!product) return;
    const livePrice = getVariantPrice(product, item.variant);
    if (
      livePrice !== item.price ||
      product.title !== item.title ||
      Boolean(product.isLiveCurrency) !== Boolean(item.isLiveCurrency) ||
      product.currencyCode !== item.currencyCode
    ) {
      item.price = livePrice;
      item.title = product.title;
      item.isLiveCurrency = Boolean(product.isLiveCurrency);
      item.currencyCode = product.currencyCode;
      cartChanged = true;
    }
  });
  if (cartChanged) persistCart();

  catalogListeners.forEach((listener) => listener(ALL_PRODUCTS));
}

export function getAllProducts() {
  return ALL_PRODUCTS;
}

export function getCatalogProducts(catalogType = 'boutique') {
  return ALL_PRODUCTS.filter((p) => (p.storefront || 'boutique') === catalogType);
}

export function getProductById(productId) {
  return ALL_PRODUCTS.find((p) => p.id === productId) || null;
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
  if (product.shopifyId || getLocale() !== 'ar' || !product.ar) {
    return {
      badge: product.badge,
      title: product.title,
      description: product.description,
      variantLabel: product.variantLabel,
      variantDisplayMap: null
    };
  }
  return {
    badge: product.ar.badge || product.badge,
    title: product.ar.title || product.title,
    description: product.ar.description || product.description,
    variantLabel: product.ar.variantLabel || product.variantLabel,
    variantDisplayMap: product.ar.variants || null
  };
}

export function getVariantDisplayName(product, variant) {
  if (!variant) return '';
  if (product?.shopifyId || getLocale() !== 'ar') return variant;
  return product?.ar?.variants?.[variant] || variant;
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
  const price = getVariantPrice(product, variant);
  const key = `${productId}__${variant || 'default'}`;
  const existing = cart.find((item) => item.key === key);

  if (existing) {
    existing.qty += 1;
    existing.price = price;
    existing.title = product.title;
    existing.isLiveCurrency = Boolean(product.isLiveCurrency);
    existing.currencyCode = product.currencyCode || SITE_CONFIG.currency;
  } else {
    cart.push({
      key,
      id: product.id,
      title: product.title,
      variant,
      variantLabel: product.variantLabel,
      price,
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
