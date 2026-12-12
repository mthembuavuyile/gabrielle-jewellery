import { buildLocalizedUrl, getLocalizedField, subscribeLocale, t } from '../config/i18n.js';
import { INSPIRATIONS } from '../data/inspirations.js';
import { SPECTRUM } from '../data/spectrum.js';
import { formatPrice } from '../utils/format.js';
import { getProductUrl } from '../utils/productUrl.js';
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
  isVariantAvailable,
  isProductAvailable,
  selectProductVariant,
  addToCart,
  subscribeCatalog,
} from '../state/store.js';
import { showToast } from './toast.js';

const SHOP_PAGE_SIZE = 12;
let visibleProductCount = SHOP_PAGE_SIZE;
let filteredProductCount = 0;
let cataloguePagination = {
  hasNextPage: false,
  loading: false,
  error: false,
  retryAppend: false
};

export function setCatalogPaginationState(nextState) {
  cataloguePagination = { ...cataloguePagination, ...nextState };
  renderProducts();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function getSwatchColor(variant) {
  const name = variant.toLowerCase();
  if (name.includes('platinum') || name.includes('silver')) return '#D8D8D4';
  if (name.includes('rose')) return '#B97875';
  if (name.includes('gold')) return '#C7A66A';
  if (name.includes('turquoise')) return '#35AEB3';
  if (name.includes('ivory')) return '#F1EBDD';
  if (name.includes('red')) return '#B94747';
  if (name.includes('blue')) return '#527A9B';
  if (name.includes('green')) return '#66846A';
  if (name.includes('black')) return '#292725';
  if (name.includes('white')) return '#FFFFFF';
  return '#B9A58E';
}

export function renderProductMedia(
  product,
  current,
  imageUrl = getProductImageUrl(product, current?.variant),
  imageAlt = product.imageAlt || product.title
) {
  const imgUrl = imageUrl;

  if (imgUrl) {
    return `<img src="${escapeHTML(imgUrl)}" alt="${escapeHTML(imageAlt)}" class="product-photo" loading="lazy" />`;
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
      const current = getProductSelection(product.id);
      const display = getProductDisplay(product);
      const priceFmt = getPriceFormatOptions(product);
      const isVault = product.storefront === 'vault';
      const selectedVariant = current.variant || product.variants?.[0] || null;
      const displayPrice = getVariantPrice(product, selectedVariant);
      const anyAvailable = isProductAvailable(product);
      const nonDefaultVariant =
        selectedVariant && selectedVariant !== product.variants?.[0] ? selectedVariant : null;
      const productUrl = getProductUrl(product, nonDefaultVariant);
      const variants = product.variants || [];
      const hasVariantChoices = variants.length > 1;
      const showSwatches = variants.length > 1 && variants.length <= 4;
      const variantOptionsHTML = showSwatches
        ? `<div class="product-card-variants" role="group" aria-label="${escapeHTML(display.variantLabel || t('product.options'))}">
            ${variants.map((variant) => {
              const label = getVariantDisplayName(product, variant);
              const available = isVariantAvailable(product, variant);
              const active = selectedVariant === variant;
              return `
                <button type="button"
                  class="product-card-variant ${active ? 'is-selected' : ''}"
                  data-action="select-card-variant"
                  data-product="${escapeHTML(product.id)}"
                  data-variant="${escapeHTML(variant)}"
                  aria-label="${escapeHTML(`${label}${!available ? `, ${t('product.soldOut')}` : ''}`)}"
                  aria-pressed="${active}"
                  ${!available ? 'disabled' : ''}>
                  <span class="product-card-swatch" style="--swatch-color: ${getSwatchColor(variant)}" aria-hidden="true"></span>
                  <span>${escapeHTML(label)}</span>
                </button>`;
            }).join('')}
          </div>`
        : '';

      return `
        <article class="product-card ${!anyAvailable ? 'is-sold-out' : ''}" id="card-${escapeHTML(product.id)}">
          <div class="product-media-wrap">
            <a href="${escapeHTML(productUrl)}" class="product-media-link" aria-label="${escapeHTML(display.title)}">
              ${renderProductMedia(product, current)}
              ${!anyAvailable ? `<span class="product-media-stock-tag">${t('product.soldOut')}</span>` : ''}
            </a>
            <button type="button" class="product-quick-add"
              data-action="${hasVariantChoices && !showSwatches ? 'open-quick-add' : 'quick-add'}"
              data-product="${escapeHTML(product.id)}"
              aria-label="${escapeHTML(t('product.quickAddLabel'))}"
              title="${escapeHTML(t('product.quickAddLabel'))}"
              ${!anyAvailable ? 'disabled' : ''}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
                <path d="M12 13v4m-2-2h4" stroke-width="2" />
              </svg>
            </button>
          </div>
          <div class="product-card-info">
            <h3 class="product-title">
              <a href="${escapeHTML(productUrl)}" class="product-title-link">${escapeHTML(display.title)}</a>
            </h3>
            <div class="product-price-row">
              <span class="product-price">${formatPrice(displayPrice, priceFmt)}</span>
              ${isVault ? `<span class="product-each">${t('product.valuation')}</span>` : ''}
            </div>
            ${variantOptionsHTML}
          </div>
        </article>`;
    })
    .join('');
}

export function renderProducts() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  const catalogType = grid.dataset.catalog || 'boutique';
  let list = getCatalogProducts(catalogType);
  const { status } = getCatalogStatus();
  const isShopListing = grid.dataset.filterable === 'true';
  const supportsLoadMore = isShopListing || grid.dataset.loadMore === 'true';

  if (isShopListing) {
    const search = (document.getElementById('shop-search')?.value || '').trim().toLocaleLowerCase();
    const category = document.getElementById('shop-category')?.value || 'all';
    const collection = document.querySelector(
      '[data-collection-filter][aria-pressed="true"]'
    )?.dataset.collectionFilter || 'all';
    const availableOnly = document.getElementById('shop-available')?.checked || false;
    const sort = document.getElementById('shop-sort')?.value || 'featured';

    if (collection !== 'all') {
      list = list.filter((product) => product.storefront === collection);
    }
    syncShopCategories(list, category);
    list = list.filter((product) => {
      const searchableText = [
        product.title,
        product.description,
        product.badge,
        ...(product.tags || [])
      ].join(' ').toLocaleLowerCase();
      return (!search || searchableText.includes(search)) &&
        (category === 'all' || product.badge === category) &&
        (!availableOnly || isProductAvailable(product));
    });

    if (sort === 'price-asc' || sort === 'price-desc') {
      const direction = sort === 'price-asc' ? 1 : -1;
      list.sort((a, b) => direction * (getVariantPrice(a, getProductSelection(a.id).variant) -
        getVariantPrice(b, getProductSelection(b.id).variant)));
    } else if (sort === 'title-asc') {
      list.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }));
    }
  }

  filteredProductCount = list.length;
  const count = document.getElementById('shop-result-count');
  if (count && isShopListing) {
    const visibleCount = Math.min(visibleProductCount, list.length);
    count.textContent = status === 'loading' && !list.length
      ? 'Loading collection…'
      : status === 'error' && !list.length
        ? 'Collection unavailable'
        : t('shop.showingProducts', {
          visible: visibleCount,
          total: `${list.length}${cataloguePagination.hasNextPage ? '+' : ''}`
        });
  }

  const pageLimit = Number.parseInt(grid.dataset.limit || '', 10);
  const productsToRender = supportsLoadMore
    ? list.slice(0, visibleProductCount)
    : Number.isInteger(pageLimit) && pageLimit > 0
      ? list.slice(0, pageLimit)
      : list;

  const loadMoreButton = document.getElementById('catalog-load-more');
  if (loadMoreButton && supportsLoadMore) {
    const hasLocalProducts = visibleProductCount < list.length;
    loadMoreButton.hidden =
      !hasLocalProducts && !cataloguePagination.hasNextPage && !cataloguePagination.error;
    loadMoreButton.disabled = cataloguePagination.loading;
    loadMoreButton.textContent = cataloguePagination.loading
      ? t('shop.loadingMore')
      : cataloguePagination.error
        ? t('shop.retryMore')
        : t('shop.loadMore');
    loadMoreButton.setAttribute('aria-busy', String(cataloguePagination.loading));
  }

  if (productsToRender.length > 0) {
    renderProductCards(grid, productsToRender);
    return;
  }

  if (status === 'loading') {
    grid.innerHTML = renderLoadingSkeletons();
    return;
  }

  if (isShopListing && status === 'ready') {
    grid.innerHTML = `
      <div class="catalog-state shop-empty-state" role="status">
        <h2 class="section-title catalog-state-title">No pieces found</h2>
        <p class="section-subtitle catalog-state-desc">${cataloguePagination.hasNextPage
          ? 'No loaded pieces match these filters yet. Load more to continue exploring.'
          : 'Try another search or adjust your filters to explore the collection.'}</p>
        <div class="catalog-state-actions">
          <button type="button" class="btn btn-outline" data-action="reset-shop-filters">Clear filters</button>
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = renderCatalogState(catalogType, status);
}

function syncShopCategories(products, selectedCategory) {
  const select = document.getElementById('shop-category');
  if (!select) return;

  const categories = [...new Set(products.map((product) => product.badge).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
  const currentCategories = Array.from(select.options)
    .slice(1)
    .map((option) => option.value);
  const hasSameCategories = currentCategories.length === categories.length &&
    currentCategories.every((category, index) => category === categories[index]);

  if (!hasSameCategories) {
    const options = ['<option value="all">All product types</option>', ...categories.map((category) =>
      `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`
    )];
    select.innerHTML = options.join('');
  }
  select.value = categories.includes(selectedCategory) ? selectedCategory : 'all';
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
      <div class="inspo-media">
        <img src="${item.image}" alt="${escapeHTML(title)}" loading="lazy" decoding="async" />
      </div>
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
      <div class="spectrum-media">
        <img src="${item.image}" alt="${escapeHTML(getLocalizedField(item, 'title'))}" loading="lazy" decoding="async" />
      </div>
      <h3 class="spectrum-title">${getLocalizedField(item, 'title')}</h3>
      <p class="spectrum-desc">${getLocalizedField(item, 'desc')}</p>
    </article>`
  ).join('');
}

export function initCatalogue({ onOpenEnquiry, onRetryCatalog, onLoadMoreCatalog } = {}) {
  const grid = document.getElementById('products-grid');
  if (grid) {
    const searchInput = document.getElementById('shop-search');
    const categorySelect = document.getElementById('shop-category');
    const availabilityFilter = document.getElementById('shop-available');
    const sortSelect = document.getElementById('shop-sort');
    const filterToggle = document.getElementById('shop-filter-toggle');
    const filterPanel = document.getElementById('shop-filters');
    const clearFiltersButton = document.getElementById('shop-clear-filters');
    const loadMoreButton = document.getElementById('catalog-load-more');
    const collectionFilters = document.querySelectorAll('[data-collection-filter]');

    [searchInput, categorySelect, availabilityFilter, sortSelect].forEach((control) => {
      control?.addEventListener('input', () => {
        visibleProductCount = SHOP_PAGE_SIZE;
        renderProducts();
      });
      control?.addEventListener('change', () => {
        visibleProductCount = SHOP_PAGE_SIZE;
        renderProducts();
      });
    });

    collectionFilters.forEach((button) => {
      button.addEventListener('click', () => {
        collectionFilters.forEach((filter) => {
          filter.setAttribute('aria-pressed', String(filter === button));
        });
        if (categorySelect) categorySelect.value = 'all';
        visibleProductCount = SHOP_PAGE_SIZE;
        renderProducts();
        if (
          button.dataset.collectionFilter !== 'all' &&
          getCatalogProducts(button.dataset.collectionFilter).length === 0 &&
          cataloguePagination.hasNextPage
        ) {
          onLoadMoreCatalog?.({ append: true });
        }
      });
    });

    loadMoreButton?.addEventListener('click', () => {
      if (cataloguePagination.loading) return;
      if (visibleProductCount < filteredProductCount) {
        visibleProductCount += SHOP_PAGE_SIZE;
        renderProducts();
      } else {
        onLoadMoreCatalog?.({
          append: cataloguePagination.error ? cataloguePagination.retryAppend : true
        });
      }
    });

    filterToggle?.addEventListener('click', () => {
      const isExpanded = filterToggle.getAttribute('aria-expanded') === 'true';
      filterToggle.setAttribute('aria-expanded', String(!isExpanded));
      if (filterPanel) filterPanel.hidden = isExpanded;
    });

    function clearShopFilters() {
      if (searchInput) searchInput.value = '';
      if (categorySelect) categorySelect.value = 'all';
      if (availabilityFilter) availabilityFilter.checked = false;
      if (sortSelect) sortSelect.value = 'featured';
      collectionFilters.forEach((filter) => {
        filter.setAttribute('aria-pressed', String(filter.dataset.collectionFilter === 'all'));
      });
      visibleProductCount = SHOP_PAGE_SIZE;
      renderProducts();
    }

    clearFiltersButton?.addEventListener('click', clearShopFilters);

    let quickAddProductId = null;
    let quickAddVariant = null;
    let cartBounceTimer;
    let returnFocusTarget = null;
    const sheet = document.createElement('div');
    sheet.className = 'quick-add-overlay';
    sheet.hidden = true;
    sheet.innerHTML = `
      <button type="button" class="quick-add-backdrop" data-action="close-quick-add" aria-label="${t('product.close')}"></button>
      <section class="quick-add-sheet" role="dialog" aria-modal="true" aria-labelledby="quick-add-title">
        <div class="quick-add-sheet-handle" aria-hidden="true"></div>
        <header class="quick-add-sheet-header">
          <h2 class="quick-add-sheet-title" id="quick-add-title"></h2>
          <button type="button" class="quick-add-sheet-close" data-action="close-quick-add" aria-label="${t('product.close')}">&times;</button>
        </header>
        <div class="quick-add-sheet-options" role="group"></div>
        <button type="button" class="btn btn-primary btn-full quick-add-sheet-confirm" data-action="confirm-quick-add"></button>
      </section>`;
    document.body.append(sheet);

    const sheetTitle = sheet.querySelector('.quick-add-sheet-title');
    const sheetOptions = sheet.querySelector('.quick-add-sheet-options');
    const sheetConfirm = sheet.querySelector('.quick-add-sheet-confirm');

    function closeQuickAdd(restoreFocus = true) {
      if (sheet.hidden) return;
      sheet.hidden = true;
      document.body.classList.remove('no-scroll');
      const productId = quickAddProductId;
      quickAddProductId = null;
      quickAddVariant = null;
      if (restoreFocus) {
        const focusTarget = returnFocusTarget?.isConnected
          ? returnFocusTarget
          : Array.from(grid.querySelectorAll('.product-quick-add')).find(
              (button) => button.dataset.product === productId
            );
        focusTarget?.focus();
      }
    }

    function addSelectedProduct(product) {
      const result = addToCart(product.id);
      if (!result) {
        showToast(t('product.soldOut'));
        return;
      }

      const variantLabel = result.variant ? getVariantDisplayName(result.product, result.variant) : '';
      showToast(variantLabel
        ? t('product.quickAddedVariant', { variant: variantLabel })
        : t('product.quickAdded'));

      const cartButton = document.getElementById('open-cart-btn');
      if (cartButton) {
        cartButton.classList.remove('is-bouncing');
        requestAnimationFrame(() => cartButton.classList.add('is-bouncing'));
        window.clearTimeout(cartBounceTimer);
        cartBounceTimer = window.setTimeout(() => cartButton.classList.remove('is-bouncing'), 520);
      }
    }

    function openQuickAdd(product, trigger) {
      quickAddProductId = product.id;
      quickAddVariant = getProductSelection(product.id).variant || product.variants?.[0] || null;
      returnFocusTarget = trigger;
      sheetTitle.textContent = getProductDisplay(product).title;
      sheetOptions.setAttribute('aria-label', getProductDisplay(product).variantLabel || t('product.options'));
      sheetOptions.innerHTML = product.variants.map((variant) => {
        const label = getVariantDisplayName(product, variant);
        const selected = variant === quickAddVariant;
        const available = isVariantAvailable(product, variant);
        return `<button type="button" class="quick-add-option ${selected ? 'is-selected' : ''}"
            data-action="select-quick-add-variant" data-variant="${escapeHTML(variant)}"
            aria-pressed="${selected}" ${!available ? 'disabled' : ''}>
            <span>${escapeHTML(label)}</span>
            <span>${formatPrice(getVariantPrice(product, variant), getPriceFormatOptions(product))}</span>
          </button>`;
      }).join('');
      sheetConfirm.textContent = t('product.addToCart');
      sheet.hidden = false;
      document.body.classList.add('no-scroll');
      sheet.querySelector('.quick-add-option:not(:disabled)')?.focus();
    }

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, product: productId, variant } = btn.dataset;

      if (action === 'open-enquiry') {
        onOpenEnquiry?.();
      } else if (action === 'retry-catalog') {
        onRetryCatalog?.();
      } else if (action === 'reset-shop-filters') {
        clearShopFilters();
      } else if (action === 'select-card-variant') {
        selectProductVariant(productId, variant);
        renderProducts();
      } else if (action === 'quick-add' || action === 'open-quick-add') {
        const product = getProductById(productId);
        if (!product) return;
        if (action === 'open-quick-add') {
          openQuickAdd(product, btn);
          return;
        }
        selectProductVariant(product.id, getProductSelection(product.id).variant || product.variants?.[0] || null);
        addSelectedProduct(product);
        renderProducts();
      }
    });

    sheet.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="close-quick-add"]')) {
        closeQuickAdd();
        return;
      }

      const option = e.target.closest('[data-action="select-quick-add-variant"]');
      if (option) {
        const product = getProductById(quickAddProductId);
        if (!product || !isVariantAvailable(product, option.dataset.variant)) return;
        quickAddVariant = option.dataset.variant;
        sheetOptions.querySelectorAll('.quick-add-option').forEach((item) => {
          const selected = item.dataset.variant === quickAddVariant;
          item.classList.toggle('is-selected', selected);
          item.setAttribute('aria-pressed', String(selected));
        });
        return;
      }

      if (e.target.closest('[data-action="confirm-quick-add"]')) {
        const product = getProductById(quickAddProductId);
        if (!product || !quickAddVariant) return;
        selectProductVariant(product.id, quickAddVariant);
        const productId = product.id;
        closeQuickAdd(false);
        addSelectedProduct(product);
        renderProducts();
        Array.from(grid.querySelectorAll('.product-quick-add'))
          .find((button) => button.dataset.product === productId)
          ?.focus();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !sheet.hidden) {
        closeQuickAdd();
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
