import { SITE_CONFIG } from '../config/site.js';
import { PRODUCTS } from '../data/products.js';

/**
 * Centralized application state for selected product variants/views
 * and persistent shopping cart items.
 */
const selectedState = {};
PRODUCTS.forEach((product) => {
  selectedState[product.id] = {
    variant: product.variants[0] || null,
    view: product.views[0] || product.variants[0] || 'default'
  };
});

let cart = loadCart();
const cartListeners = new Set();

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

export function getProductSelection(productId) {
  return selectedState[productId];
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
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return null;

  const variant = selectedState[productId]?.variant ?? null;
  const key = `${productId}__${variant || 'default'}`;
  const existing = cart.find((item) => item.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key,
      id: product.id,
      title: product.title,
      variant,
      variantLabel: product.variantLabel,
      price: product.price,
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
