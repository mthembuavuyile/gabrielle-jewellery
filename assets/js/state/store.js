import { SITE_CONFIG } from '../config/site.js';
import { PRODUCTS } from '../data/products.js';
import { VAULT_PRODUCTS } from '../data/vaultProducts.js';

const ALL_PRODUCTS = [...PRODUCTS, ...VAULT_PRODUCTS];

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
 * Merges live Shopify products into the local catalogue by matching `handle` to `id`.
 * Keeps existing local products as fallback and appends any new Shopify-only products.
 */
export function syncShopifyProducts(shopifyProducts) {
  if (!Array.isArray(shopifyProducts) || !shopifyProducts.length) return;

  shopifyProducts.forEach((sp) => {
    const existing = ALL_PRODUCTS.find(
      (p) => p.id === sp.handle || p.title.toLowerCase() === sp.title.toLowerCase()
    );

    if (existing) {
      existing.shopifyId = sp.shopifyId;
      existing.shopifyHandle = sp.handle;
      existing.shopifyVariantMap = sp.variantMap;
      existing.defaultShopifyVariantId = sp.defaultVariantId;
      if (sp.price > 0) existing.price = sp.price;
      if (sp.imageUrl) {
        existing.imageUrl = sp.imageUrl;
        existing.imageAlt = sp.imageAlt;
      }
      if (sp.variants.length) {
        existing.variantLabel = sp.variantLabel || existing.variantLabel;
        existing.variants = sp.variants;
        const sel = selectedState[existing.id];
        if (sel && !sp.variants.includes(sel.variant)) {
          sel.variant = sp.variants[0];
          sel.view = sp.variants[0];
        }
      }
    } else {
      const newProduct = {
        id: sp.handle,
        storefront: sp.storefront,
        badge: sp.badge,
        title: sp.title,
        description: sp.description,
        price: sp.price,
        imageUrl: sp.imageUrl,
        imageAlt: sp.imageAlt,
        variantLabel: sp.variantLabel,
        variants: sp.variants,
        views: sp.variants,
        shopifyId: sp.shopifyId,
        shopifyHandle: sp.handle,
        shopifyVariantMap: sp.variantMap,
        defaultShopifyVariantId: sp.defaultVariantId
      };
      ALL_PRODUCTS.push(newProduct);
      ensureSelectedState(newProduct);
    }
  });

  // Update prices in existing cart items to reflect live Shopify pricing
  let cartChanged = false;
  cart.forEach((item) => {
    const product = getProductById(item.id);
    if (!product) return;
    const livePrice = getVariantPrice(product, item.variant);
    if (livePrice !== item.price) {
      item.price = livePrice;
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

export function getCartSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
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
  } else {
    cart.push({
      key,
      id: product.id,
      title: product.title,
      variant,
      variantLabel: product.variantLabel,
      price,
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
