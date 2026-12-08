import { SITE_CONFIG } from '../config/site.js';
import { formatAED } from '../utils/format.js';
import { getProductArtwork } from '../utils/artwork.js';
import {
  getProductUrl,
  parseProductRoute,
  resolveVariantFromParam
} from '../utils/productUrl.js';
import {
  getProductById,
  getProductSelection,
  getVariantPrice,
  selectProductVariant,
  toggleProductWornView,
  subscribeCatalog,
  addToCart
} from '../state/store.js';
import { renderProductMedia } from './catalogue.js';
import { showToast } from './toast.js';

/**
 * Renders and manages the dedicated Product Detail Page (`/products/<handle>`).
 */
export function initProductDetail({
  onStripeCheckout,
  onOpenEnquiry,
  isCatalogSyncing = false
} = {}) {
  const root = document.getElementById('product-detail-root');
  if (!root) {
    return { setSyncing: () => {} };
  }

  let syncing = Boolean(isCatalogSyncing);
  let appliedRouteVariant = false;

  function render() {
    const { handle, variantParam } = parseProductRoute();
    const product = handle ? getProductById(handle) : null;

    if (!product) {
      if (syncing && handle) {
        root.innerHTML = `
          <div class="product-detail-state">
            <p class="eyebrow">Maison Gabrielle</p>
            <h1 class="section-title">Loading piece&hellip;</h1>
          </div>`;
        return;
      }

      document.title = 'Piece Not Found — Maison Gabrielle Jewellery';
      root.innerHTML = `
        <div class="product-detail-state">
          <p class="eyebrow">Maison Gabrielle</p>
          <h1 class="section-title">Piece not found</h1>
          <p class="section-subtitle">
            This piece may have been privately acquired or moved. Explore our current collections below.
          </p>
          <div class="product-detail-state-actions">
            <a href="/index.html#shop" class="btn btn-primary">Fine Jewellery</a>
            <a href="/rare-gems.html#shop" class="btn btn-outline">Rare Gems Vault</a>
          </div>
        </div>`;
      return;
    }

    if (!appliedRouteVariant && variantParam) {
      const matched = resolveVariantFromParam(product, variantParam);
      if (matched) {
        selectProductVariant(product.id, matched);
      }
      appliedRouteVariant = true;
    }

    const current = getProductSelection(product.id);
    const hasWornView = (product.views || []).includes('Worn view');
    const isWornActive = current.view === 'Worn view';
    const isVault = Boolean(product.stripeDeposit) || product.storefront === 'vault';
    const displayPrice = getVariantPrice(product, current.variant);
    const catalogHref = isVault ? '/rare-gems.html#shop' : '/index.html#shop';
    const catalogLabel = isVault ? 'Rare Gems Vault' : 'Fine Jewellery';

    document.title = `${product.title} — Maison Gabrielle Jewellery`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && product.description) {
      metaDesc.setAttribute('content', product.description);
    }

    const wornToggleHTML = hasWornView
      ? `<button type="button"
          class="media-view-toggle ${isWornActive ? 'active' : ''}"
          data-action="toggle-worn"
          data-product="${product.id}"
          aria-pressed="${isWornActive ? 'true' : 'false'}">
          ${isWornActive ? 'Piece view' : 'Worn view'}
        </button>`
      : '';

    const variantsHTML = product.variants?.length
      ? `<div class="variant-group">
          <span class="variant-label">${product.variantLabel}:<strong class="variant-current">${current.variant}</strong></span>
          <div class="variant-options" role="group" aria-label="Select ${product.variantLabel}">
            ${product.variants
              .map(
                (v) => `
              <button type="button"
                class="variant-swatch ${current.variant === v ? 'active' : ''}"
                data-action="select-variant"
                data-product="${product.id}"
                data-variant="${v}"
                title="${product.variantLabel}: ${v}"
                aria-label="${product.variantLabel}: ${v}"
                aria-pressed="${current.variant === v ? 'true' : 'false'}">
                <span class="variant-swatch-thumb">${getProductArtwork(product.id, v)}</span>
                <span class="variant-swatch-name">${v}</span>
              </button>`
              )
              .join('')}
          </div>
        </div>`
      : '';

    const instantCheckoutLabel = product.shopifyId
      ? 'Buy now'
      : product.stripeDeposit
        ? `Reserve (${formatAED(product.stripeDeposit)})`
        : 'Buy now';

    const depositNoteHTML = product.stripeDeposit
      ? `<p class="product-detail-deposit">Private reservation deposit: ${formatAED(product.stripeDeposit)} (holds piece exclusively for 72 hours)</p>`
      : '';

    root.innerHTML = `
      <nav class="product-breadcrumb" aria-label="Breadcrumb">
        <a href="/index.html">Home</a>
        <span aria-hidden="true">/</span>
        <a href="${catalogHref}">${catalogLabel}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${product.title}</span>
      </nav>

      <div class="product-detail-grid">
        <div class="product-detail-media">
          <span class="product-badge">${product.badge}</span>
          ${renderProductMedia(product, current)}
          ${wornToggleHTML}
        </div>

        <div class="product-detail-info">
          <p class="eyebrow">${product.badge}</p>
          <h1 class="product-detail-title">${product.title}</h1>
          <div class="product-detail-price-row">
            <span class="product-detail-price">${formatAED(displayPrice)}</span>
            <span class="product-each">${isVault ? 'valuation' : 'each'}</span>
          </div>
          ${depositNoteHTML}
          <p class="product-detail-desc">${product.description}</p>
          ${variantsHTML}
          <div class="product-cta-stack">
            <button type="button" class="btn btn-primary btn-full" data-action="add-to-cart" data-product="${product.id}">
              Add to cart
            </button>
            <button type="button" class="btn btn-outline btn-full" data-action="stripe-pay" data-product="${product.id}">
              ${instantCheckoutLabel}
            </button>
            <button type="button" class="btn btn-outline btn-full" data-action="enquire-piece" data-product="${product.id}">
              Enquire about this piece
            </button>
          </div>
          <div class="product-direct-links">
            <a href="${SITE_CONFIG.social.instagramUrl}" target="_blank" rel="noopener noreferrer" class="product-direct-link">
              Order on Instagram
            </a>
            <span class="product-direct-sep" aria-hidden="true">&middot;</span>
            <button type="button" class="product-direct-link" data-action="copy-product-link" data-product="${product.id}">
              Copy link
            </button>
          </div>
          <p class="product-detail-meta">
            All pieces are set with natural diamonds only. Orders are confirmed personally by Gabrielle, including availability, sizing, certification, and insured delivery.
          </p>
        </div>
      </div>`;
  }

  root.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const { action, product: productId, variant } = btn.dataset;
    const product = getProductById(productId);
    if (!product) return;

    if (action === 'select-variant') {
      selectProductVariant(product.id, variant);
      const nextUrl = getProductUrl(product, variant);
      window.history.replaceState({}, '', nextUrl);
      render();
    } else if (action === 'toggle-worn') {
      toggleProductWornView(product.id);
      render();
    } else if (action === 'add-to-cart') {
      const result = addToCart(product.id);
      if (result) {
        const suffix = result.variant ? ` (${result.variant})` : '';
        showToast(`Added ${result.product.title}${suffix} to your cart`);
      }
    } else if (action === 'stripe-pay') {
      const sel = getProductSelection(product.id);
      onStripeCheckout?.(product, sel?.variant || null);
    } else if (action === 'enquire-piece') {
      const sel = getProductSelection(product.id);
      const variantNote = sel?.variant ? ` (${sel.variant})` : '';
      onOpenEnquiry?.(`Piece Enquiry: ${product.title}${variantNote}`);
    } else if (action === 'copy-product-link') {
      const sel = getProductSelection(product.id);
      const shareUrl = getProductUrl(product, sel?.variant || null, { absolute: true });
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Product link copied');
      } catch {
        showToast(shareUrl);
      }
    }
  });

  subscribeCatalog(render);
  render();

  return {
    setSyncing(next) {
      syncing = Boolean(next);
      render();
    }
  };
}
