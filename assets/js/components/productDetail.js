import { SITE_CONFIG } from '../config/site.js';
import { buildLocalizedUrl, subscribeLocale, t } from '../config/i18n.js';
import { formatPrice } from '../utils/format.js';
import { getProductArtwork } from '../utils/artwork.js';
import {
  getProductUrl,
  parseProductRoute,
  resolveVariantFromParam
} from '../utils/productUrl.js';
import {
  getPriceFormatOptions,
  getProductById,
  getProductDisplay,
  getProductSelection,
  getVariantDisplayName,
  getVariantPrice,
  selectProductVariant,
  toggleProductWornView,
  subscribeCatalog,
  addToCart
} from '../state/store.js';
import { renderProductMedia } from './catalogue.js';
import { showToast } from './toast.js';

/**
 * Renders and manages the dedicated Product Detail Page (`/products/<handle>` and `/ar/products/<handle>`).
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
            <p class="eyebrow">${SITE_CONFIG.brandName}</p>
            <h1 class="section-title">${t('product.loading')}</h1>
          </div>`;
        return;
      }

      document.title = `${t('product.notFoundTitle')} — Maison Gabriella Jewellery`;
      root.innerHTML = `
        <div class="product-detail-state">
          <p class="eyebrow">${SITE_CONFIG.brandName}</p>
          <h1 class="section-title">${t('product.notFoundTitle')}</h1>
          <p class="section-subtitle">${t('product.notFoundDesc')}</p>
          <div class="product-detail-state-actions">
            <a href="${buildLocalizedUrl('/index.html#shop')}" class="btn btn-primary">${t('product.fineJewellery')}</a>
            <a href="${buildLocalizedUrl('/rare-gems.html#shop')}" class="btn btn-outline">${t('product.rareGemsVault')}</a>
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
    const display = getProductDisplay(product);
    const priceFmt = getPriceFormatOptions(product);
    const hasWornView = (product.views || []).includes('Worn view');
    const isWornActive = current.view === 'Worn view';
    const isVault = Boolean(product.stripeDeposit) || product.storefront === 'vault';
    const displayPrice = getVariantPrice(product, current.variant);
    const homeHref = buildLocalizedUrl('/index.html');
    const catalogHref = buildLocalizedUrl(isVault ? '/rare-gems.html#shop' : '/index.html#shop');
    const catalogLabel = isVault ? t('product.rareGemsVault') : t('product.fineJewellery');

    document.title = `${display.title} — Maison Gabriella Jewellery`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && display.description) {
      metaDesc.setAttribute('content', display.description);
    }

    const wornToggleHTML = hasWornView
      ? `<button type="button"
          class="media-view-toggle ${isWornActive ? 'active' : ''}"
          data-action="toggle-worn"
          data-product="${product.id}"
          aria-pressed="${isWornActive ? 'true' : 'false'}">
          ${isWornActive ? t('product.pieceView') : t('product.wornView')}
        </button>`
      : '';

    const variantsHTML = product.variants?.length
      ? `<div class="variant-group">
          <span class="variant-label">${display.variantLabel}:<strong class="variant-current">${getVariantDisplayName(product, current.variant)}</strong></span>
          <div class="variant-options" role="group" aria-label="${display.variantLabel}">
            ${product.variants
              .map((v) => {
                const vLabel = getVariantDisplayName(product, v);
                return `
              <button type="button"
                class="variant-swatch ${current.variant === v ? 'active' : ''}"
                data-action="select-variant"
                data-product="${product.id}"
                data-variant="${v}"
                title="${display.variantLabel}: ${vLabel}"
                aria-label="${display.variantLabel}: ${vLabel}"
                aria-pressed="${current.variant === v ? 'true' : 'false'}">
                <span class="variant-swatch-thumb">${getProductArtwork(product.id, v)}</span>
                <span class="variant-swatch-name">${vLabel}</span>
              </button>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

    const instantCheckoutLabel = product.shopifyId
      ? t('product.buyNow')
      : product.stripeDeposit
        ? t('product.reserve', { amount: formatPrice(product.stripeDeposit, priceFmt) })
        : t('product.buyNow');

    const depositNoteHTML = product.stripeDeposit
      ? `<p class="product-detail-deposit">${t('product.depositNote', { amount: formatPrice(product.stripeDeposit, priceFmt) })}</p>`
      : '';

    root.innerHTML = `
      <nav class="product-breadcrumb" aria-label="Breadcrumb">
        <a href="${homeHref}">${t('product.home')}</a>
        <span aria-hidden="true">/</span>
        <a href="${catalogHref}">${catalogLabel}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${display.title}</span>
      </nav>

      <div class="product-detail-grid">
        <div class="product-detail-media">
          <span class="product-badge">${display.badge}</span>
          ${renderProductMedia(product, current)}
          ${wornToggleHTML}
        </div>

        <div class="product-detail-info">
          <p class="eyebrow">${display.badge}</p>
          <h1 class="product-detail-title">${display.title}</h1>
          <div class="product-detail-price-row">
            <span class="product-detail-price">${formatPrice(displayPrice, priceFmt)}</span>
            <span class="product-each">${isVault ? t('product.valuation') : t('product.each')}</span>
          </div>
          ${depositNoteHTML}
          <p class="product-detail-desc">${display.description}</p>
          ${variantsHTML}
          <div class="product-cta-stack">
            <button type="button" class="btn btn-primary btn-full" data-action="add-to-cart" data-product="${product.id}">
              ${t('product.addToCart')}
            </button>
            <button type="button" class="btn btn-outline btn-full" data-action="stripe-pay" data-product="${product.id}">
              ${instantCheckoutLabel}
            </button>
            <button type="button" class="btn btn-outline btn-full" data-action="enquire-piece" data-product="${product.id}">
              ${t('product.enquirePiece')}
            </button>
          </div>
          <div class="product-direct-links">
            <a href="${SITE_CONFIG.social.instagramUrl}" target="_blank" rel="noopener noreferrer" class="product-direct-link">
              ${t('product.orderInstagram')}
            </a>
            <span class="product-direct-sep" aria-hidden="true">&middot;</span>
            <button type="button" class="product-direct-link" data-action="copy-product-link" data-product="${product.id}">
              ${t('product.copyLink')}
            </button>
          </div>
          <p class="product-detail-meta">
            ${t('product.pdpMeta')}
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
        const display = getProductDisplay(result.product);
        const vLabel = result.variant ? getVariantDisplayName(result.product, result.variant) : '';
        const suffix = vLabel ? ` (${vLabel})` : '';
        showToast(t('product.addedToCart', { title: `${display.title}${suffix}` }));
      }
    } else if (action === 'stripe-pay') {
      const sel = getProductSelection(product.id);
      onStripeCheckout?.(product, sel?.variant || null);
    } else if (action === 'enquire-piece') {
      const sel = getProductSelection(product.id);
      const display = getProductDisplay(product);
      const vLabel = sel?.variant ? getVariantDisplayName(product, sel.variant) : '';
      const variantNote = vLabel ? ` (${vLabel})` : '';
      onOpenEnquiry?.(`${display.title}${variantNote}`);
    } else if (action === 'copy-product-link') {
      const sel = getProductSelection(product.id);
      const shareUrl = getProductUrl(product, sel?.variant || null, { absolute: true });
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast(t('product.linkCopied'));
      } catch {
        showToast(shareUrl);
      }
    }
  });

  subscribeCatalog(render);
  subscribeLocale(render);
  render();

  return {
    setSyncing(next) {
      syncing = Boolean(next);
      render();
    }
  };
}
