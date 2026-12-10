import { SITE_CONFIG } from '../config/site.js';
import { buildLocalizedUrl, getLocalizedField, subscribeLocale, t } from '../config/i18n.js';
import { INSPIRATIONS } from '../data/inspirations.js';
import { SPECTRUM } from '../data/spectrum.js';
import { formatPrice } from '../utils/format.js';
import { getProductUrl } from '../utils/productUrl.js';
import { getInspirationArtwork, getSpectrumDiamondSVG } from '../utils/artwork.js';
import {
  getCatalogProducts,
  getCatalogStatus,
  getProductById,
  getProductDisplay,
  getProductImageUrl,
  getProductSelection,
  getPriceFormatOptions,
  getVariantDisplayName,
  getVariantPrice,
  isProductAvailable,
  isVariantAvailable,
  selectProductVariant,
  subscribeCatalog,
  addToCart
} from '../state/store.js';
import { showToast } from './toast.js';

export function renderProductMedia(product, current) {
  const imgUrl = getProductImageUrl(product, current?.variant);

  if (imgUrl) {
    return `<img src="${imgUrl}" alt="${product.imageAlt || product.title}" class="product-photo" loading="lazy" />`;
  }

  return `
    <div class="product-media-placeholder" aria-hidden="true">
      <img src="/assets/images/brand-gem-badge.svg" alt="" width="44" height="44" />
    </div>`;
}

function renderLoadingSkeletons() {
  return Array.from({ length: 2 })
    .map(
      () => `
      <div class="product-card product-card-skeleton" aria-hidden="true">
        <div class="skeleton-block skeleton-media"></div>
        <div class="skeleton-block skeleton-title"></div>
        <div class="skeleton-block skeleton-line"></div>
        <div class="skeleton-block skeleton-line skeleton-line-short"></div>
        <div class="skeleton-block skeleton-btn"></div>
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
      const current = getProductSelection(product.id);
      const display = getProductDisplay(product);
      const priceFmt = getPriceFormatOptions(product);
      const isVault = product.storefront === 'vault';
      const displayPrice = getVariantPrice(product, current.variant);
      const variantAvailable = isVariantAvailable(product, current.variant);
      const anyAvailable = isProductAvailable(product);

      const variantsHTML = product.variants?.length
        ? `<div class="variant-group">
            <span class="variant-label">${display.variantLabel}:<strong class="variant-current">${getVariantDisplayName(product, current.variant)}</strong></span>
            <div class="variant-options" role="group" aria-label="${display.variantLabel}">
              ${product.variants
                .map((v) => {
                  const vLabel = getVariantDisplayName(product, v);
                  const vAvailable = isVariantAvailable(product, v);
                  const vImg = product.shopifyVariantMap?.[v]?.imageUrl || product.imageUrl || null;
                  const thumbHTML = vImg
                    ? `<span class="variant-swatch-thumb"><img src="${vImg}" alt="" class="variant-swatch-img" loading="lazy" /></span>`
                    : '';
                  return `
                <button type="button"
                  class="variant-swatch ${current.variant === v ? 'active' : ''} ${!vImg ? 'variant-swatch-text' : ''} ${!vAvailable ? 'is-sold-out' : ''}"
                  data-action="select-variant"
                  data-product="${product.id}"
                  data-variant="${v}"
                  title="${display.variantLabel}: ${vLabel}${!vAvailable ? ` (${t('product.soldOut')})` : ''}"
                  aria-label="${display.variantLabel}: ${vLabel}${!vAvailable ? ` (${t('product.soldOut')})` : ''}"
                  aria-pressed="${current.variant === v ? 'true' : 'false'}">
                  ${thumbHTML}
                  <span class="variant-swatch-name">${vLabel}</span>
                </button>`;
                })
                .join('')}
            </div>
          </div>`
        : '';

      const nonDefaultVariant =
        current.variant && current.variant !== product.variants?.[0] ? current.variant : null;
      const productUrl = getProductUrl(product, nonDefaultVariant);

      const ctaStackHTML = variantAvailable
        ? `<div class="product-cta-stack">
            <button type="button" class="btn btn-primary btn-full" data-action="add-to-cart" data-product="${product.id}">
              ${t('product.addToCart')}
            </button>
            <button type="button" class="btn btn-outline btn-full" data-action="stripe-pay" data-product="${product.id}">
              ${t('product.buyNow')}
            </button>
          </div>`
        : `<div class="product-cta-stack">
            <button type="button" class="btn btn-outline btn-full" disabled>
              ${t('product.soldOut')}
            </button>
            <button type="button" class="btn btn-primary btn-full" data-action="enquire-piece" data-product="${product.id}">
              ${t('product.enquireSimilar')}
            </button>
          </div>`;

      return `
        <article class="product-card ${!anyAvailable ? 'is-sold-out' : ''}" id="card-${product.id}">
          <div>
            <div class="product-media-wrap">
              <span class="product-badge">${!anyAvailable ? t('product.soldOut') : display.badge}</span>
              <a href="${productUrl}" class="product-media-link" aria-label="${display.title}">
                ${renderProductMedia(product, current)}
              </a>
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
              ${!variantAvailable ? `<span class="product-stock-tag">${t('product.soldOut')}</span>` : ''}
            </div>
            ${variantsHTML}
            ${ctaStackHTML}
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

export function initCatalogue({ onStripeCheckout, onOpenEnquiry, onRetryCatalog } = {}) {
  const grid = document.getElementById('products-grid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, product, variant } = btn.dataset;

      if (action === 'select-variant') {
        selectProductVariant(product, variant);
        renderProducts();
      } else if (action === 'add-to-cart') {
        const result = addToCart(product);
        if (result) {
          const display = getProductDisplay(result.product);
          const vLabel = result.variant ? getVariantDisplayName(result.product, result.variant) : '';
          const suffix = vLabel ? ` (${vLabel})` : '';
          showToast(t('product.addedToCart', { title: `${display.title}${suffix}` }));
        } else {
          showToast(t('product.soldOut'));
        }
      } else if (action === 'stripe-pay') {
        const item = getProductById(product);
        const sel = getProductSelection(product);
        if (item && isVariantAvailable(item, sel?.variant || null)) {
          onStripeCheckout?.(item, sel?.variant || null);
        }
      } else if (action === 'enquire-piece') {
        const item = getProductById(product);
        const sel = getProductSelection(product);
        if (item) {
          const vLabel = sel?.variant ? ` (${getVariantDisplayName(item, sel.variant)})` : '';
          onOpenEnquiry?.(`${item.title}${vLabel}`);
        }
      } else if (action === 'open-enquiry') {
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
