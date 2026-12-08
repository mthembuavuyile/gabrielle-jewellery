import { SITE_CONFIG } from '../config/site.js';
import { INSPIRATIONS } from '../data/inspirations.js';
import { SPECTRUM } from '../data/spectrum.js';
import { formatAED } from '../utils/format.js';
import { getProductUrl } from '../utils/productUrl.js';
import {
  getProductArtwork,
  getInspirationArtwork,
  getSpectrumDiamondSVG
} from '../utils/artwork.js';
import {
  getCatalogProducts,
  getProductById,
  getProductSelection,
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
        : isVault
          ? `Reserve (${formatAED(product.stripeDeposit)})`
          : 'Buy now';

      const nonDefaultVariant =
        current.variant && current.variant !== product.variants?.[0] ? current.variant : null;
      const productUrl = getProductUrl(product, nonDefaultVariant);

      return `
        <article class="product-card" id="card-${product.id}">
          <div>
            <div class="product-media-wrap">
              <span class="product-badge">${product.badge}</span>
              <a href="${productUrl}" class="product-media-link" aria-label="View ${product.title}">
                ${renderProductMedia(product, current)}
              </a>
              ${wornToggleHTML}
            </div>
            <h3 class="product-title">
              <a href="${productUrl}" class="product-title-link">${product.title}</a>
            </h3>
            <p class="product-desc">${product.description}</p>
          </div>
          <div class="product-bottom">
            <div class="product-price-row">
              <span class="product-price">${formatAED(displayPrice)}</span>
              <span class="product-each">${isVault ? 'valuation' : 'each'}</span>
            </div>
            ${variantsHTML}
            <div class="product-cta-stack">
              <button type="button" class="btn btn-primary btn-full" data-action="add-to-cart" data-product="${product.id}">
                Add to cart
              </button>
              <button type="button" class="btn btn-outline btn-full" data-action="stripe-pay" data-product="${product.id}">
                ${instantCheckoutLabel}
              </button>
            </div>
            <div class="product-direct-links">
              <a href="${SITE_CONFIG.social.instagramUrl}" target="_blank" rel="noopener noreferrer" class="product-direct-link">
                Order on Instagram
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

  grid.innerHTML = INSPIRATIONS.map(
    (item) => `
    <article class="inspo-card">
      <div class="inspo-media">${getInspirationArtwork(item.art)}</div>
      <h3 class="inspo-title">${item.title}</h3>
      <p class="inspo-desc">${item.desc}</p>
      ${item.priceNote ? `<div class="inspo-tag">${item.priceNote}</div>` : ''}
    </article>`
  ).join('');
}

export function renderSpectrum() {
  const grid = document.getElementById('spectrum-grid');
  if (!grid) return;

  grid.innerHTML = SPECTRUM.map(
    (item) => `
    <article class="spectrum-card">
      <div class="spectrum-media">${getSpectrumDiamondSVG(item.key)}</div>
      <h3 class="spectrum-title">${item.title}</h3>
      <p class="spectrum-desc">${item.desc}</p>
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
          const suffix = result.variant ? ` (${result.variant})` : '';
          showToast(`Added ${result.product.title}${suffix} to your cart`);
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

  subscribeCatalog(renderProducts);
  renderProducts();
  renderInspiration();
  renderSpectrum();
}
