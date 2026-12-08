import { SITE_CONFIG } from '../config/site.js';
import { getLocalizedField, subscribeLocale, t } from '../config/i18n.js';
import { INSPIRATIONS } from '../data/inspirations.js';
import { SPECTRUM } from '../data/spectrum.js';
import { formatPrice } from '../utils/format.js';
import { getProductUrl } from '../utils/productUrl.js';
import {
  getProductArtwork,
  getInspirationArtwork,
  getSpectrumDiamondSVG
} from '../utils/artwork.js';
import {
  getCatalogProducts,
  getProductById,
  getProductDisplay,
  getProductSelection,
  getPriceFormatOptions,
  getVariantDisplayName,
  getVariantPrice,
  selectProductVariant,
  toggleProductWornView,
  subscribeCatalog,
  addToCart
} from '../state/store.js';
import { showToast } from './toast.js';

export function renderProductMedia(product, current) {
  const isWornActive = current.view === 'Worn view';
  const variantImg = current.variant ? product.shopifyVariantMap?.[current.variant]?.imageUrl : null;
  const imgUrl = !isWornActive ? variantImg || product.imageUrl : null;

  if (imgUrl) {
    return `<img src="${imgUrl}" alt="${product.imageAlt || product.title}" class="product-photo" loading="lazy" />`;
  }
  return getProductArtwork(product.id, current.view);
}

function renderProductCards(grid, list) {
  grid.innerHTML = list
    .map((product) => {
      const current = getProductSelection(product.id);
      const display = getProductDisplay(product);
      const priceFmt = getPriceFormatOptions(product);
      const hasWornView = (product.views || []).includes('Worn view');
      const isWornActive = current.view === 'Worn view';
      const isVault = Boolean(product.stripeDeposit);
      const displayPrice = getVariantPrice(product, current.variant);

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
        : isVault
          ? t('product.reserve', { amount: formatPrice(product.stripeDeposit, priceFmt) })
          : t('product.buyNow');

      const nonDefaultVariant =
        current.variant && current.variant !== product.variants?.[0] ? current.variant : null;
      const productUrl = getProductUrl(product, nonDefaultVariant);

      return `
        <article class="product-card" id="card-${product.id}">
          <div>
            <div class="product-media-wrap">
              <span class="product-badge">${display.badge}</span>
              <a href="${productUrl}" class="product-media-link" aria-label="${display.title}">
                ${renderProductMedia(product, current)}
              </a>
              ${wornToggleHTML}
            </div>
            <h3 class="product-title">
              <a href="${productUrl}" class="product-title-link">${display.title}</a>
            </h3>
            <p class="product-desc">${display.description}</p>
          </div>
          <div class="product-bottom">
            <div class="product-price-row">
              <span class="product-price">${formatPrice(displayPrice, priceFmt)}</span>
              <span class="product-each">${isVault ? t('product.valuation') : t('product.each')}</span>
            </div>
            ${variantsHTML}
            <div class="product-cta-stack">
              <button type="button" class="btn btn-primary btn-full" data-action="add-to-cart" data-product="${product.id}">
                ${t('product.addToCart')}
              </button>
              <button type="button" class="btn btn-outline btn-full" data-action="stripe-pay" data-product="${product.id}">
                ${instantCheckoutLabel}
              </button>
            </div>
            <div class="product-direct-links">
              <a href="${SITE_CONFIG.social.instagramUrl}" target="_blank" rel="noopener noreferrer" class="product-direct-link">
                ${t('product.orderInstagram')}
              </a>
            </div>
          </div>
        </article>`;
    })
    .join('');
}

export function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  const catalogType = grid.dataset.catalog || 'boutique';
  const list = getCatalogProducts(catalogType);
  renderProductCards(grid, list);
}

export function renderInspiration() {
  const grid = document.getElementById('inspiration-grid');
  if (!grid) return;

  grid.innerHTML = INSPIRATIONS.map((item) => {
    const title = getLocalizedField(item, 'title');
    const desc = getLocalizedField(item, 'desc');
    const priceNote = getLocalizedField(item, 'priceNote');
    return `
    <article class="inspo-card">
      <div class="inspo-media">${getInspirationArtwork(item.art)}</div>
      <h3 class="inspo-title">${title}</h3>
      <p class="inspo-desc">${desc}</p>
      ${priceNote ? `<div class="inspo-tag">${priceNote}</div>` : ''}
    </article>`;
  }).join('');
}

export function renderSpectrum() {
  const grid = document.getElementById('spectrum-grid');
  if (!grid) return;

  grid.innerHTML = SPECTRUM.map(
    (item) => `
    <article class="spectrum-card">
      <div class="spectrum-media">${getSpectrumDiamondSVG(item.key)}</div>
      <h3 class="spectrum-title">${getLocalizedField(item, 'title')}</h3>
      <p class="spectrum-desc">${getLocalizedField(item, 'desc')}</p>
    </article>`
  ).join('');
}

export function initCatalogue({ onStripeCheckout } = {}) {
  const grid = document.getElementById('products-grid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, product, variant } = btn.dataset;

      if (action === 'select-variant') {
        selectProductVariant(product, variant);
        renderProducts();
      } else if (action === 'toggle-worn') {
        toggleProductWornView(product);
        renderProducts();
      } else if (action === 'add-to-cart') {
        const result = addToCart(product);
        if (result) {
          const display = getProductDisplay(result.product);
          const vLabel = result.variant ? getVariantDisplayName(result.product, result.variant) : '';
          const suffix = vLabel ? ` (${vLabel})` : '';
          showToast(t('product.addedToCart', { title: `${display.title}${suffix}` }));
        }
      } else if (action === 'stripe-pay') {
        const item = getProductById(product);
        const sel = getProductSelection(product);
        if (item) {
          onStripeCheckout?.(item, sel?.variant || null);
        }
      }
    });
  }

  function renderAll() {
    renderProducts();
    renderInspiration();
    renderSpectrum();
  }

  subscribeCatalog(renderProducts);
  subscribeLocale(renderAll);
  renderAll();
}
