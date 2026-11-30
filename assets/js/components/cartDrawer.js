import { formatAED } from '../utils/format.js';
import { getProductArtwork } from '../utils/artwork.js';
import {
  getCart,
  getCartCount,
  getCartSubtotal,
  updateCartItemQty,
  removeCartItem,
  subscribeCart
} from '../state/store.js';

/**
 * Initializes the slide-over shopping cart drawer.
 */
export function initCartDrawer({ onBeforeOpen, onOverlayChange, onCheckoutEnquiry, onStripeCartCheckout }) {
  const cartDrawer = document.getElementById('cart-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartBody = document.getElementById('cart-body');
  const cartFooter = document.getElementById('cart-footer');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const headerCartCountEl = document.getElementById('header-cart-count');
  const checkoutEnquiryBtn = document.getElementById('checkout-enquiry-btn');
  const checkoutStripeBtn = document.getElementById('checkout-stripe-btn');

  function isOpen() {
    return cartDrawer?.classList.contains('open') ?? false;
  }

  function open() {
    onBeforeOpen?.();
    cartDrawer?.classList.add('open');
    drawerBackdrop?.classList.add('open');
    onOverlayChange?.();
  }

  function close() {
    cartDrawer?.classList.remove('open');
    onOverlayChange?.();
  }

  function render() {
    const items = getCart();
    const count = getCartCount();
    if (headerCartCountEl) {
      headerCartCountEl.textContent = String(count);
      headerCartCountEl.hidden = count === 0;
    }
    openCartBtn?.classList.toggle('has-items', count > 0);

    if (!cartBody || !cartFooter) return;

    if (!items.length) {
      cartFooter.hidden = true;
      cartBody.innerHTML = `
        <div class="cart-empty-state">
          <p class="cart-empty-text">Your cart is empty.</p>
          <button type="button" class="btn btn-outline" id="empty-shop-btn">Shop the collection</button>
        </div>`;

      const emptyShopBtn = document.getElementById('empty-shop-btn');
      emptyShopBtn?.addEventListener('click', () => {
        close();
        document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }

    cartFooter.hidden = false;
    if (cartSubtotalEl) {
      cartSubtotalEl.textContent = formatAED(getCartSubtotal());
    }

    cartBody.innerHTML = items
      .map(
        (item) => `
      <div class="cart-item">
        <div class="cart-item-thumb">${getProductArtwork(item.id, item.variant || 'default')}</div>
        <div>
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-meta">
            ${item.variant ? `${item.variantLabel}: ${item.variant} &middot; ` : ''}${formatAED(item.price)}
          </div>
          <div class="cart-item-controls">
            <div class="qty-box">
              <button type="button" class="qty-btn" data-cart-action="dec" data-key="${item.key}" aria-label="Decrease quantity">&minus;</button>
              <span class="qty-val">${item.qty}</span>
              <button type="button" class="qty-btn" data-cart-action="inc" data-key="${item.key}" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="variant-label cart-remove-btn" data-cart-action="remove" data-key="${item.key}">
              Remove
            </button>
          </div>
        </div>
      </div>`
      )
      .join('');
  }

  cartBody?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cart-action]');
    if (!btn) return;
    const { cartAction, key } = btn.dataset;

    if (cartAction === 'inc') updateCartItemQty(key, 1);
    if (cartAction === 'dec') updateCartItemQty(key, -1);
    if (cartAction === 'remove') removeCartItem(key);
  });

  openCartBtn?.addEventListener('click', open);
  closeCartBtn?.addEventListener('click', close);

  checkoutStripeBtn?.addEventListener('click', () => {
    const items = getCart();
    if (!items.length) return;
    const total = getCartSubtotal();
    close();
    onStripeCartCheckout?.(items, total);
  });

  checkoutEnquiryBtn?.addEventListener('click', () => {
    const items = getCart();
    const lines = items.map(
      (item) =>
        `• ${item.title}${item.variant ? ` (${item.variantLabel}: ${item.variant})` : ''} x${item.qty} — ${formatAED(item.price * item.qty)}`
    );
    const total = getCartSubtotal();
    const summary = `Selected pieces:\n${lines.join('\n')}\n\nEstimated Total: ${formatAED(total)}\n\nPlease confirm availability, sizing and delivery details.`;
    close();
    onCheckoutEnquiry?.('Collection Order Confirmation Request', summary);
  });

  subscribeCart(render);
  render();

  return { open, close, isOpen };
}
