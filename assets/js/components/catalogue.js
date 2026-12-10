import { buildLocalizedUrl, getLocalizedField, subscribeLocale, t } from '../config/i18n.js';
import { INSPIRATIONS } from '../data/inspirations.js';
import { SPECTRUM } from '../data/spectrum.js';
import { formatPrice } from '../utils/format.js';
import { getProductUrl } from '../utils/productUrl.js';
import { getInspirationArtwork, getSpectrumDiamondSVG } from '../utils/artwork.js';
import {
  getCatalogProducts,
  getCatalogStatus,
  getProductDisplay,
  getProductImageUrl,
  getPriceFormatOptions,
  getVariantPrice,
  isProductAvailable,
  subscribeCatalog,
} from '../state/store.js';

export function renderProductMedia(
  product,
  current,
  imageUrl = getProductImageUrl(product, current?.variant),
  imageAlt = product.imageAlt || product.title
) {
  const imgUrl = imageUrl;

  if (imgUrl) {
    return `<img src="${imgUrl}" alt="${imageAlt}" class="product-photo" loading="lazy" />`;
  }

  return `
    <div class="product-media-placeholder" aria-hidden="true">
      <img src="/assets/images/brand-gem-badge.svg" alt="" width="52" height="52" />
    </div>`;
}

function renderLoadingSkeletons() {
  return Array.from({ length: 3 })
    .map(
      () => `
      <div class="product-card product-card-skeleton" aria-hidden="true">
        <div class="skeleton-block skeleton-media"></div>
        <div class="skeleton-block skeleton-title"></div>
        <div class="skeleton-block skeleton-line skeleton-line-short"></div>
      </div>`
    )
    .join('');
}

function renderCatalogState(catalogType, status) {
  if (status === 'error') {
    return `
      <div class="catalog-state" role="status">
        <p class="eyebrow">${t('catalog.errorEyebrow')}</p>
        <h3 class="section-title catalog-state-title">${t('catalog.errorTitle')}</h3>
        <p class="section-subtitle catalog-state-desc">${t('catalog.errorDesc')}</p>
        <div class="catalog-state-actions">
          <button type="button" class="btn btn-primary" data-action="retry-catalog">${t('catalog.retry')}</button>
          <button type="button" class="btn btn-outline" data-action="open-enquiry">${t('catalog.enquireCta')}</button>
        </div>
      </div>`;
  }

  const isVault = catalogType === 'vault';
  const sisterHref = buildLocalizedUrl(isVault ? '/index.html' : '/rare-gems.html');
  const sisterLabel = isVault ? t('catalog.exploreBoutique') : t('catalog.exploreVault');

  return `
    <div class="catalog-state" role="status">
      <p class="eyebrow">${t(isVault ? 'catalog.emptyVaultEyebrow' : 'catalog.emptyBoutiqueEyebrow')}</p>
      <h3 class="section-title catalog-state-title">${t(isVault ? 'catalog.emptyVaultTitle' : 'catalog.emptyBoutiqueTitle')}</h3>
      <p class="section-subtitle catalog-state-desc">${t(isVault ? 'catalog.emptyVaultDesc' : 'catalog.emptyBoutiqueDesc')}</p>
      <div class="catalog-state-actions">
        <button type="button" class="btn btn-primary" data-action="open-enquiry">${t('catalog.enquireCta')}</button>
        <a href="${sisterHref}" class="btn btn-outline">${sisterLabel}</a>
      </div>
    </div>`;
}

function renderProductCards(grid, list) {
  grid.innerHTML = list
    .map((product) => {
      const display = getProductDisplay(product);
      const priceFmt = getPriceFormatOptions(product);
      const isVault = product.storefront === 'vault';
      const displayPrice = getVariantPrice(product);
      const anyAvailable = isProductAvailable(product);

      const productUrl = getProductUrl(product);

      return `
        <article class="product-card ${!anyAvailable ? 'is-sold-out' : ''}" id="card-${product.id}">
          <a href="${productUrl}" class="product-media-link" aria-label="${display.title}">
            <div class="product-media-wrap">
              ${renderProductMedia(product, null)}
              ${!anyAvailable ? `<span class="product-media-stock-tag">${t('product.soldOut')}</span>` : ''}
            </div>
          </a>
          <div class="product-card-info">
            <h3 class="product-title">
              <a href="${productUrl}" class="product-title-link">${display.title}</a>
            </h3>
            <div class="product-price-row">
              <span class="product-price">${formatPrice(displayPrice, priceFmt)}</span>
              ${isVault ? `<span class="product-each">${t('product.valuation')}</span>` : ''}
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
  const { status } = getCatalogStatus();

  if (list.length > 0) {
    renderProductCards(grid, list);
    return;
  }

  if (status === 'loading') {
    grid.innerHTML = renderLoadingSkeletons();
    return;
  }

  grid.innerHTML = renderCatalogState(catalogType, status);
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

export function initCatalogue({ onOpenEnquiry, onRetryCatalog } = {}) {
  const grid = document.getElementById('products-grid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action } = btn.dataset;

      if (action === 'open-enquiry') {
        onOpenEnquiry?.();
      } else if (action === 'retry-catalog') {
        onRetryCatalog?.();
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
