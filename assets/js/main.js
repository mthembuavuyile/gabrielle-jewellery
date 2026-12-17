import { t } from './config/i18n.js';
import { initCatalogue, setCatalogPaginationState } from './components/catalogue.js';
import { siteHeaderReady } from './components/siteHeader.js';
import { siteFooterReady } from './components/siteFooter.js';
import { initProductDetail } from './components/productDetail.js';
import { initCartDrawer } from './components/cartDrawer.js';
import { initEnquiryModal } from './components/enquiryModal.js';
import { initLocaleModal } from './components/localeModal.js';
import { initNavigation } from './components/navigation.js';
import { initConciergeWidget } from './components/conciergeWidget.js';
import { initNewsletter } from './components/newsletter.js';
import { showToast } from './components/toast.js';
import {
  getAllProducts,
  getCart,
  getCatalogProducts,
  getProductById,
  getShopifyVariantId,
  setCatalogStatus,
  syncShopifyProducts
} from './state/store.js';
import {
  isShopifyConfigured,
  fetchShopifyProducts,
  createShopifyCheckout
} from './services/shopify.js';
import { parseProductRoute } from './utils/productUrl.js';

const SHOPIFY_PRODUCT_PAGE_SIZE = 24;

/**
 * Application bootstrap — Maison Gabriella Jewellery (live Shopify storefront).
 */
async function bootstrap() {
  await Promise.all([siteHeaderReady, siteFooterReady]);

  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const conciergeLauncher = document.getElementById('concierge-launcher');

  let cartDrawer;
  let navigation;
  let enquiryModal;
  let localeModal;
  let newsletter;
  let conciergeWidget;

  function hasActiveOverlay() {
    return (
      (cartDrawer?.isOpen() ?? false) ||
      (navigation?.isMobileNavOpen() ?? false) ||
      (enquiryModal?.isOpen() ?? false) ||
      (localeModal?.isOpen() ?? false) ||
      (newsletter?.isIssueOpen() ?? false) ||
      (newsletter?.isLeadOpen() ?? false)
    );
  }

  function syncOverlays() {
    const cartOpen = cartDrawer?.isOpen() ?? false;
    const navOpen = navigation?.isMobileNavOpen() ?? false;
    const blockingOpen = hasActiveOverlay();

    drawerBackdrop?.classList.toggle('open', cartOpen || navOpen);
    document.body.classList.toggle('no-scroll', blockingOpen);
    conciergeLauncher?.classList.toggle('is-suppressed', blockingOpen);
  }

  enquiryModal = initEnquiryModal({
    onOverlayChange: syncOverlays
  });

  async function launchShopifyCheckout(lines) {
    if (!isShopifyConfigured() || !lines.length || lines.some((l) => !l.merchandiseId)) {
      showToast(t('product.checkoutUnavailable'));
      return;
    }

    try {
      showToast(t('product.checkoutConnecting'));
      const { checkoutUrl } = await createShopifyCheckout(lines);
      window.location.href = checkoutUrl;
    } catch (err) {
      console.error('Shopify checkout error:', err);
      showToast(t('product.checkoutUnavailable'));
    }
  }

  cartDrawer = initCartDrawer({
    onBeforeOpen: () => navigation?.closeMobileNav(false),
    onOverlayChange: syncOverlays,
    onCheckoutEnquiry: (subject, notes) => enquiryModal.open(subject, notes),
    onStripeCartCheckout: (items) => {
      const lines = items.map((item) => ({
        merchandiseId: getShopifyVariantId(item.id, item.variant) || item.shopifyVariantId,
        quantity: item.qty
      }));
      launchShopifyCheckout(lines);
    }
  });

  navigation = initNavigation({
    onBeforeOpenMobileNav: () => cartDrawer?.close(),
    onOverlayChange: syncOverlays,
    onOpenEnquiry: (subject) => enquiryModal.open(subject),
    hasActiveOverlay
  });

  conciergeWidget = initConciergeWidget({
    onOpenEnquiry: (subject) => enquiryModal.open(subject)
  });

  newsletter = initNewsletter({
    onOverlayChange: syncOverlays,
    hasActiveOverlay
  });

  drawerBackdrop?.addEventListener('click', () => {
    cartDrawer.close();
    navigation.closeMobileNav(false);
  });

  let nextProductCursor = null;
  let catalogSyncInProgress = false;

  async function syncShopifyCatalog({ append = false } = {}) {
    if (catalogSyncInProgress) return;
    if (!isShopifyConfigured()) {
      setCatalogStatus('error', 'Shopify storefront API is not configured.');
      return;
    }

    catalogSyncInProgress = true;
    if (!append) {
      nextProductCursor = null;
      setCatalogPaginationState({ hasNextPage: false, loading: true, error: false });
    } else {
      setCatalogPaginationState({ loading: true, error: false });
    }

    if (!getAllProducts().length) {
      setCatalogStatus('loading');
    }

    try {
      const targetHandle = !append && document.getElementById('product-detail-root')
        ? parseProductRoute().handle
        : '';
      const selectedCollection = document.querySelector(
        '[data-collection-filter][aria-pressed="true"]'
      )?.dataset.collectionFilter;
      const targetCollection = document.getElementById('products-grid')?.dataset.catalog === 'vault'
        ? 'vault'
        : append && selectedCollection && selectedCollection !== 'all'
          ? selectedCollection
          : '';
      const targetCollectionCount = targetCollection
        ? getCatalogProducts(targetCollection).length
        : 0;
      const needsMorePages = () =>
        (targetHandle && !getProductById(targetHandle)) ||
        (targetCollection && getCatalogProducts(targetCollection).length <= targetCollectionCount) ||
        getCart().some((item) => !item.shopifyVariantId && !getProductById(item.id));
      let page;
      do {
        const requestCursor = nextProductCursor;
        page = await fetchShopifyProducts(
          SHOPIFY_PRODUCT_PAGE_SIZE,
          undefined,
          requestCursor
        );

        if (
          page.pageInfo.hasNextPage &&
          (!page.pageInfo.endCursor || page.pageInfo.endCursor === requestCursor)
        ) {
          throw new Error('Shopify returned a product cursor that did not advance.');
        }

        syncShopifyProducts(page.products, {
          append: append || Boolean((targetHandle || targetCollection) && getAllProducts().length),
          complete: !page.pageInfo.hasNextPage
        });
        nextProductCursor = page.pageInfo.endCursor;
        const shouldContinue = page.pageInfo.hasNextPage && needsMorePages();
        setCatalogPaginationState({
          hasNextPage: page.pageInfo.hasNextPage,
          loading: Boolean(shouldContinue),
          error: false
        });

        if (shouldContinue) {
          setCatalogStatus('loading');
        }
      } while (page.pageInfo.hasNextPage && needsMorePages());
    } catch (err) {
      console.warn('Shopify catalog sync failed:', err.message);
      const canRetryFromCurrentState = append || getAllProducts().length > 0;
      setCatalogPaginationState({
        loading: false,
        hasNextPage: canRetryFromCurrentState,
        error: canRetryFromCurrentState,
        retryAppend: append
      });
      const productDetailUnavailable =
        document.getElementById('product-detail-root') &&
        !getProductById(parseProductRoute().handle);
      if (!getAllProducts().length || productDetailUnavailable) {
        setCatalogStatus('error', err.message);
      } else {
        setCatalogStatus('ready', err.message);
      }
    } finally {
      catalogSyncInProgress = false;
    }
  }

  initCatalogue({
    onOpenEnquiry: (subject) => enquiryModal.open(subject),
    onRetryCatalog: () => syncShopifyCatalog(),
    onLoadMoreCatalog: ({ append } = {}) => syncShopifyCatalog({ append })
  });

  initProductDetail({
    onOpenEnquiry: (subject) => enquiryModal.open(subject),
    onRetryCatalog: syncShopifyCatalog
  });

  localeModal = initLocaleModal({
    onBeforeOpen: () => {
      navigation?.closeMobileNav(false);
      cartDrawer?.close();
    },
    onOverlayChange: syncOverlays,
    onPreferencesChanged: () => syncShopifyCatalog()
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (navigation.isMobileNavOpen()) navigation.closeMobileNav(true);
    if (cartDrawer.isOpen()) cartDrawer.close();
    if (enquiryModal.isOpen()) enquiryModal.close();
    if (localeModal.isOpen()) localeModal.close();
    if (newsletter.isIssueOpen()) newsletter.closeIssue();
    if (newsletter.isLeadOpen()) newsletter.closeLead();
    if (conciergeWidget.isOpen()) conciergeWidget.close();
  });

  syncShopifyCatalog();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
