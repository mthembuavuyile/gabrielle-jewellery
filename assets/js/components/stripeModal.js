import { SITE_CONFIG } from '../config/site.js';
import { getPriceFormatOptions } from '../state/store.js';
import { formatPrice } from '../utils/format.js';
import { showToast } from './toast.js';

/**
 * Interactive Stripe Payment Link preview modal.
 * Allows clients to demo one-click Stripe payment links per product or for the full cart,
 * and seamlessly swaps to live `buy.stripe.com` URLs when SITE_CONFIG.stripe.mode === 'live'.
 */
export function initStripeModal({ onOverlayChange, onSuccessClearCart }) {
  const modal = document.getElementById('stripe-modal');
  if (!modal) {
    return { openForProduct: () => {}, openForCart: () => {}, close: () => {}, isOpen: () => false };
  }

  const closeBtn = document.getElementById('close-stripe-modal-btn');
  const itemTitleEl = document.getElementById('stripe-item-title');
  const itemMetaEl = document.getElementById('stripe-item-meta');
  const amountEl = document.getElementById('stripe-amount');
  const urlDisplayEl = document.getElementById('stripe-link-url');
  const copyLinkBtn = document.getElementById('stripe-copy-link-btn');
  const form = document.getElementById('stripe-demo-form');
  const emailInput = document.getElementById('stripe-email');
  const payBtn = document.getElementById('stripe-pay-btn');
  const payBtnLabel = document.getElementById('stripe-pay-btn-label');
  const formView = document.getElementById('stripe-form-view');
  const successView = document.getElementById('stripe-success-view');
  const successSummary = document.getElementById('stripe-success-summary');
  const doneBtn = document.getElementById('stripe-done-btn');

  let currentContext = null;

  function isOpen() {
    return modal.classList.contains('open');
  }

  function resetViews() {
    if (formView) formView.hidden = false;
    if (successView) successView.hidden = true;
    if (payBtn) payBtn.disabled = false;
  }

  function openModal(context) {
    if (SITE_CONFIG.stripe.mode === 'live' && context.stripeLink) {
      window.open(context.stripeLink, '_blank', 'noopener,noreferrer');
      return;
    }

    currentContext = context;
    resetViews();

    const priceOpts = { isLiveCurrency: Boolean(context.isLiveCurrency) };
    if (itemTitleEl) itemTitleEl.textContent = context.title;
    if (itemMetaEl) itemMetaEl.textContent = context.meta;
    if (amountEl) amountEl.textContent = formatPrice(context.amount, priceOpts);
    if (urlDisplayEl) urlDisplayEl.textContent = context.stripeLink;
    if (payBtnLabel) {
      payBtnLabel.textContent = context.isDeposit
        ? `Pay Reservation Deposit · ${formatPrice(context.amount, priceOpts)}`
        : `Pay ${formatPrice(context.amount, priceOpts)} via Stripe`;
    }

    modal.classList.add('open');
    onOverlayChange?.();
    setTimeout(() => emailInput?.focus(), 60);
  }

  function openForProduct(product, variant = null) {
    const isDeposit = Boolean(product.stripeDeposit);
    const amount = isDeposit ? product.stripeDeposit : product.price;
    const priceOpts = getPriceFormatOptions(product);
    const metaParts = [
      variant ? `${product.variantLabel}: ${variant}` : product.badge,
      isDeposit
        ? `Private reservation deposit (Full price ${formatPrice(product.price, priceOpts)})`
        : 'Full piece payment · Natural diamonds'
    ];

    openModal({
      type: 'product',
      title: product.title,
      meta: metaParts.filter(Boolean).join(' · '),
      amount,
      isDeposit,
      isLiveCurrency: priceOpts.isLiveCurrency,
      stripeLink: product.stripeLink || SITE_CONFIG.stripe.baseCheckoutUrl
    });
  }

  function openForCart(items, subtotal) {
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const summaryTitles = items
      .map((item) => `${item.title}${item.variant ? ` (${item.variant})` : ''} ×${item.qty}`)
      .join(', ');

    openModal({
      type: 'cart',
      title: `Maison Gabriella Order (${count} ${count === 1 ? 'piece' : 'pieces'})`,
      meta: summaryTitles,
      amount: subtotal,
      isDeposit: false,
      isLiveCurrency: true,
      stripeLink: `${SITE_CONFIG.stripe.baseCheckoutUrl}_cart`
    });
  }

  function close() {
    modal.classList.remove('open');
    onOverlayChange?.();
  }

  closeBtn?.addEventListener('click', close);
  doneBtn?.addEventListener('click', close);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  copyLinkBtn?.addEventListener('click', async () => {
    const url = currentContext?.stripeLink || SITE_CONFIG.stripe.baseCheckoutUrl;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Stripe payment link copied to clipboard');
    } catch {
      showToast(`Stripe link: ${url}`);
    }
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentContext) return;
    if (payBtn) payBtn.disabled = true;

    const clientEmail = emailInput?.value.trim() || 'your email';

    setTimeout(() => {
      if (formView) formView.hidden = true;
      if (successView) successView.hidden = false;
      if (successSummary) {
        successSummary.textContent = `Demo Stripe receipt for ${currentContext.title} (${formatPrice(
          currentContext.amount,
          { isLiveCurrency: Boolean(currentContext.isLiveCurrency) }
        )}) prepared for ${clientEmail}. Gabriella will personally confirm sizing and insured delivery.`;
      }
      if (currentContext.type === 'cart') {
        onSuccessClearCart?.();
      }
      showToast('Stripe demo payment confirmed');
    }, 450);
  });

  return { openForProduct, openForCart, close, isOpen };
}
