import { PRODUCTS } from '../data/products.js';
import { INSPIRATIONS } from '../data/inspirations.js';
import { SPECTRUM } from '../data/spectrum.js';
import { formatAED } from '../utils/format.js';
import {
  getProductArtwork,
  getInspirationArtwork,
  getSpectrumDiamondSVG
} from '../utils/artwork.js';
import {
  getProductSelection,
  selectProductVariant,
  toggleProductWornView,
  addToCart
} from '../state/store.js';
import { showToast } from './toast.js';

export function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  grid.innerHTML = PRODUCTS.map((product) => {
    const current = getProductSelection(product.id);
    const hasWornView = product.views.includes('Worn view');
    const isWornActive = current.view === 'Worn view';

    const wornToggleHTML = hasWornView
      ? `<button type="button"
          class="media-view-toggle ${isWornActive ? 'active' : ''}"
          data-action="toggle-worn"
          data-product="${product.id}"
          aria-pressed="${isWornActive ? 'true' : 'false'}">
          ${isWornActive ? 'Piece view' : 'Worn view'}
        </button>`
      : '';

    const variantsHTML = product.variants.length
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

    return `
      <article class="product-card" id="card-${product.id}">
        <div>
          <div class="product-media-wrap">
            <span class="product-badge">${product.badge}</span>
            ${getProductArtwork(product.id, current.view)}
            ${wornToggleHTML}
          </div>
          <h3 class="product-title">${product.title}</h3>
          <p class="product-desc">${product.description}</p>
        </div>
        <div class="product-bottom">
          <div class="product-price-row">
            <span class="product-price">${formatAED(product.price)}</span>
            <span class="product-each">each</span>
          </div>
          ${variantsHTML}
          <button type="button" class="btn btn-primary btn-full" data-action="add-to-cart" data-product="${product.id}">
            Add to cart
          </button>
        </div>
      </article>`;
  }).join('');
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

export function initCatalogue() {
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
      }
    });
  }

  renderProducts();
  renderInspiration();
  renderSpectrum();
}
