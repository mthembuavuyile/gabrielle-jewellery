import { SITE_CONFIG } from '../config/site.js';
import { buildLocalizedUrl, subscribeLocale, t } from '../config/i18n.js';
import { formatPrice } from '../utils/format.js';
import {
  getProductUrl,
  parseProductRoute,
  resolveVariantFromParam
} from '../utils/productUrl.js';
import {
  getCatalogStatus,
  getPriceFormatOptions,
  getProductById,
  getProductDisplay,
  getProductImageUrl,
  getProductSelection,
  getVariantDisplayName,
  getVariantPrice,
  isProductAvailable,
  isVariantAvailable,
  selectProductVariant,
  subscribeCatalog,
  addToCart
} from '../state/store.js';
import { renderProductMedia } from './catalogue.js';
import { showToast } from './toast.js';

const SITE_ORIGIN = 'https://maisongabriellajewellery.com';

function setMetaContent(selector, content) {
  if (!content) return;
  document.querySelector(selector)?.setAttribute('content', content);
}

function updateProductStructuredData(product, display, canonicalUrl, imageUrl, price, available) {
  let script = document.getElementById('product-json-ld');
  if (!script) {
    script = document.createElement('script');
    script.id = 'product-json-ld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: display.title,
    description: display.description || undefined,
    url: canonicalUrl,
    image: imageUrl ? [imageUrl] : undefined,
    brand: {
      '@type': 'Brand',
      name: 'Maison Gabriella Jewellery'
    }
  };

  if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
    schema.offers = {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'AED',
      price: price.toFixed(2),
      availability: available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/SoldOut'
    };
  }

  script.textContent = JSON.stringify(schema);
}

/**
 * Renders and manages the dedicated Product Detail Page (`/products/<handle>`).
 */
export function initProductDetail({
  onOpenEnquiry,
  onRetryCatalog
} = {}) {
  const root = document.getElementById('product-detail-root');
  if (!root) {
    return;
  }

  let appliedRouteVariant = false;
  let selectedGalleryImageIndex = -1;

  function render() {
    const { handle, variantParam } = parseProductRoute();
    const product = handle ? getProductById(handle) : null;
    const { status } = getCatalogStatus();

    if (!product) {
      if (status === 'loading' && handle) {
        root.innerHTML = `
          <div class="product-detail-state">
            <p class="eyebrow">${SITE_CONFIG.brandName}</p>
            <h1 class="section-title">${t('product.loading')}</h1>
          </div>`;
        return;
      }

      if (status === 'error' && handle) {
        document.title = `${t('catalog.errorTitle')} — Maison Gabriella Jewellery`;
        root.innerHTML = `
          <div class="product-detail-state">
            <p class="eyebrow">${t('catalog.errorEyebrow')}</p>
            <h1 class="section-title">${t('catalog.errorTitle')}</h1>
            <p class="section-subtitle">${t('catalog.errorDesc')}</p>
            <div class="product-detail-state-actions">
              <button type="button" class="btn btn-primary" data-action="retry-catalog">${t('catalog.retry')}</button>
              <a href="${buildLocalizedUrl('/index.html#shop')}" class="btn btn-outline">${t('product.fineJewellery')}</a>
            </div>
          </div>`;
        return;
      }

      document.title = `${t('product.notFoundTitle')} — Maison Gabriella Jewellery`;
      setMetaContent('meta[name="robots"]', 'noindex');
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
    const isVault = product.storefront === 'vault';
    const displayPrice = getVariantPrice(product, current.variant);
    const variantAvailable = isVariantAvailable(product, current.variant);
    const anyAvailable = isProductAvailable(product);
    const homeHref = buildLocalizedUrl('/index.html');
    const catalogHref = buildLocalizedUrl(isVault ? '/rare-gems.html#shop' : '/index.html#shop');
    const catalogLabel = isVault ? t('product.rareGemsVault') : t('product.fineJewellery');
    const variantImageUrls = new Set(
      Object.values(product.shopifyVariantMap || {})
        .map((variant) => variant.imageUrl)
        .filter(Boolean)
    );
    const galleryImages = (product.images || []).filter((image) => !variantImageUrls.has(image.url));
    const selectedVariantImage = getProductImageUrl(product, current.variant);
    if (selectedGalleryImageIndex >= galleryImages.length) {
      selectedGalleryImageIndex = -1;
    }
    const activeGalleryImage = galleryImages[selectedGalleryImageIndex] || null;

    document.title = `${display.title} — Maison Gabriella Jewellery`;
    setMetaContent('meta[name="robots"]', 'index, follow');
    setMetaContent('meta[name="description"]', display.description);

    const canonicalUrl = `${SITE_ORIGIN}/products/${encodeURIComponent(product.id)}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);

    const primaryImage = activeGalleryImage?.url || selectedVariantImage || product.imageUrl || '';
    const absoluteImage = primaryImage.startsWith('http')
      ? primaryImage
      : primaryImage
        ? `${SITE_ORIGIN}${primaryImage.startsWith('/') ? '' : '/'}${primaryImage}`
        : `${SITE_ORIGIN}/assets/images/hero/maison-gabriella-hero-desktop.jpg`;

    setMetaContent('meta[property="og:title"]', `${display.title} — Maison Gabriella Jewellery`);
    setMetaContent('meta[property="og:description"]', display.description);
    setMetaContent('meta[property="og:url"]', canonicalUrl);
    setMetaContent('meta[property="og:image"]', absoluteImage);
    setMetaContent('meta[name="twitter:title"]', `${display.title} — Maison Gabriella Jewellery`);
    setMetaContent('meta[name="twitter:description"]', display.description);
    setMetaContent('meta[name="twitter:image"]', absoluteImage);
    updateProductStructuredData(product, display, canonicalUrl, absoluteImage, displayPrice, anyAvailable);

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

    const galleryThumbnailsHTML = galleryImages.length > 1
      ? `<div class="product-gallery-thumbnails" role="group" aria-label="${display.title}">
          ${galleryImages
            .map(
              (image, index) => `
            <button type="button"
              class="product-gallery-thumbnail ${index === selectedGalleryImageIndex ? 'is-active' : ''}"
              data-action="select-product-image"
              data-product="${product.id}"
              data-image-index="${index}"
              aria-label="${display.title}, image ${index + 1}"
              aria-pressed="${index === selectedGalleryImageIndex ? 'true' : 'false'}">
              <img src="${image.url}" alt="" loading="lazy" />
            </button>`
            )
            .join('')}
        </div>`
      : '';

    const ctaStackHTML = variantAvailable
      ? `<div class="product-detail-actions">
          <button type="button" class="btn btn-primary btn-full" data-action="add-to-cart" data-product="${product.id}">
            ${t('product.addToCart')}
          </button>
          <button type="button" class="product-detail-enquiry" data-action="enquire-piece" data-product="${product.id}">
            ${t('product.enquirePiece')}
          </button>
        </div>`
      : `<div class="product-detail-actions">
          <button type="button" class="btn btn-outline btn-full" disabled>
            ${t('product.soldOut')}
          </button>
          <button type="button" class="product-detail-enquiry" data-action="enquire-piece" data-product="${product.id}">
            ${t('product.enquireSimilar')}
          </button>
        </div>`;

    root.innerHTML = `
      <nav class="product-breadcrumb" aria-label="Breadcrumb">
        <a href="${homeHref}">${t('product.home')}</a>
        <span aria-hidden="true">/</span>
        <a href="${catalogHref}">${catalogLabel}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${display.title}</span>
      </nav>

      <div class="product-detail-grid">
        <div class="product-detail-gallery">
          <div class="product-detail-media">
            ${!anyAvailable ? `<span class="product-media-stock-tag">${t('product.soldOut')}</span>` : ''}
            ${renderProductMedia(
              product,
              current,
              activeGalleryImage?.url,
              activeGalleryImage?.altText || display.title
            )}
          </div>
          ${galleryThumbnailsHTML}
        </div>

        <div class="product-detail-info">
          <p class="eyebrow">${display.badge}</p>
          <h1 class="product-detail-title">${display.title}</h1>
          <div class="product-detail-price-row">
            <span class="product-detail-price">${formatPrice(displayPrice, priceFmt)}</span>
            ${isVault ? `<span class="product-each">${t('product.valuation')}</span>` : ''}
            ${!variantAvailable ? `<span class="product-stock-tag">${t('product.soldOut')}</span>` : ''}
          </div>
          <p class="product-detail-desc">${display.description}</p>
          ${variantsHTML}
          ${ctaStackHTML}
          <div class="product-direct-links">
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
    if (action === 'retry-catalog') {
      onRetryCatalog?.();
      return;
    }

    const product = getProductById(productId);
    if (!product) return;

    if (action === 'select-variant') {
      selectProductVariant(product.id, variant);
      selectedGalleryImageIndex = -1;
      const nextUrl = getProductUrl(product, variant);
      window.history.replaceState({}, '', nextUrl);
      render();
    } else if (action === 'select-product-image') {
      const imageIndex = Number(btn.dataset.imageIndex);
      if (Number.isInteger(imageIndex) && imageIndex >= 0 && imageIndex < (product.images || []).length) {
        selectedGalleryImageIndex = imageIndex;
        render();
      }
    } else if (action === 'add-to-cart') {
      const result = addToCart(product.id);
      if (result) {
        const display = getProductDisplay(result.product);
        const vLabel = result.variant ? getVariantDisplayName(result.product, result.variant) : '';
        const suffix = vLabel ? ` (${vLabel})` : '';
        showToast(t('product.addedToCart', { title: `${display.title}${suffix}` }));
      } else {
        showToast(t('product.soldOut'));
      }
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
}
