import { buildLocalizedUrl, subscribeLocale, t } from '../config/i18n.js';
import { formatPrice } from '../utils/format.js';
import {
  getCart,
  getCartCount,
  getCartSubtotal,
  getPriceFormatOptions,
  getProductById,
  getProductDisplay,
  getProductImageUrl,
  getVariantDisplayName,
  updateCartItemQty,
  removeCartItem,
  clearCart,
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
          <p class="cart-empty-text">${t('cart.empty')}</p>
          <button type="button" class="btn btn-outline" id="empty-shop-btn">${t('cart.shopCollection')}</button>
        </div>`;

      const emptyShopBtn = document.getElementById('empty-shop-btn');
      emptyShopBtn?.addEventListener('click', () => {
        close();
        const shopEl = document.getElementById('shop');
        if (shopEl) {
          shopEl.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.location.href = buildLocalizedUrl('/index.html#shop');
        }
      });
      return;
    }

    cartFooter.hidden = false;
    if (cartSubtotalEl) {
      cartSubtotalEl.textContent = formatPrice(getCartSubtotal(), { isLiveCurrency: true });
    }

    const itemsHTML = items
      .map((item) => {
        const product = getProductById(item.id);
        const display = product ? getProductDisplay(product) : { title: item.title, variantLabel: item.variantLabel };
        const variantLabel = display?.variantLabel || item.variantLabel;
        const variantValue = product && item.variant ? getVariantDisplayName(product, item.variant) : item.variant;
        const priceFmt = product
          ? getPriceFormatOptions(product)
          : { isLiveCurrency: Boolean(item.isLiveCurrency && item.currencyCode) };
        const thumbUrl = (product ? getProductImageUrl(product, item.variant) : null) || item.imageUrl;
        const thumbHTML = thumbUrl
          ? `<img src="${thumbUrl}" alt="${display?.title || item.title}" class="cart-item-photo" loading="lazy" />`
          : `<img src="/assets/images/brand-gem-badge.svg" alt="" width="28" height="28" class="cart-item-placeholder" />`;

        return `
      <div class="cart-item">
        <div class="cart-item-thumb">${thumbHTML}</div>
        <div>
          <div class="cart-item-title">${display?.title || item.title}</div>
          <div class="cart-item-meta">
            ${variantValue ? `${variantLabel}: ${variantValue} &middot; ` : ''}${formatPrice(item.price, priceFmt)}
          </div>
          <div class="cart-item-controls">
            <div class="qty-box">
              <button type="button" class="qty-btn" data-cart-action="dec" data-key="${item.key}" aria-label="Decrease quantity">&minus;</button>
              <span class="qty-val">${item.qty}</span>
              <button type="button" class="qty-btn" data-cart-action="inc" data-key="${item.key}" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="variant-label cart-remove-btn" data-cart-action="remove" data-key="${item.key}">
              ${t('cart.remove')}
            </button>
          </div>
        </div>
      </div>`;
      })
      .join('');

    cartBody.innerHTML = `
      <div class="cart-clear-row">
        <button type="button" class="variant-label cart-remove-btn" data-cart-action="clear">
          ${t('cart.clearAll')}
        </button>
      </div>
      ${itemsHTML}`;
  }

  cartBody?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cart-action]');
    if (!btn) return;
    const { cartAction, key } = btn.dataset;

    if (cartAction === 'inc') updateCartItemQty(key, 1);
    if (cartAction === 'dec') updateCartItemQty(key, -1);
    if (cartAction === 'remove') removeCartItem(key);
    if (cartAction === 'clear') clearCart();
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
    const lines = items.map((item) => {
      const product = getProductById(item.id);
      const priceFmt = product ? getPriceFormatOptions(product) : { isLiveCurrency: false };
      return `• ${item.title}${item.variant ? ` (${item.variantLabel}: ${item.variant})` : ''} x${item.qty} — ${formatPrice(item.price * item.qty, priceFmt)}`;
    });
    const total = getCartSubtotal();
    const summary = `Selected pieces:\n${lines.join('\n')}\n\nEstimated Total: ${formatPrice(total, { isLiveCurrency: true })}\n\nPlease confirm availability, sizing and delivery details.`;
    close();
    onCheckoutEnquiry?.('Collection Order Confirmation Request', summary);
  });

  subscribeCart(render);
  subscribeLocale(render);
  render();

  return { open, close, isOpen };
}
