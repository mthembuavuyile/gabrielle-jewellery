import { applyDocumentLanguage, t } from './config/i18n.js';
import { initCatalogue } from './components/catalogue.js';
import { renderFooterPayments } from './components/footerPayments.js';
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
  getShopifyVariantId,
  setCatalogStatus,
  syncShopifyProducts
} from './state/store.js';
import {
  isShopifyConfigured,
  fetchShopifyProducts,
  createShopifyCheckout
} from './services/shopify.js';

/**
 * Application bootstrap — Maison Gabriella Jewellery (live Shopify storefront).
 */
function bootstrap() {
  applyDocumentLanguage();
  renderFooterPayments();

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
      (newsletter?.isIssueOpen() ?? false)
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
        merchandiseId: getShopifyVariantId(item.id, item.variant),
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
    onOverlayChange: syncOverlays
  });

  drawerBackdrop?.addEventListener('click', () => {
    cartDrawer.close();
    navigation.closeMobileNav(false);
  });

  function handleProductCheckout(product, variant) {
    const merchandiseId = getShopifyVariantId(product.id, variant);
    launchShopifyCheckout([{ merchandiseId, quantity: 1 }]);
  }

  function syncShopifyCatalog() {
    if (!isShopifyConfigured()) {
      setCatalogStatus('error', 'Shopify storefront API is not configured.');
      return;
    }

    if (!getAllProducts().length) {
      setCatalogStatus('loading');
    }

    fetchShopifyProducts()
      .then((products) => {
        syncShopifyProducts(products);
      })
      .catch((err) => {
        console.warn('Shopify catalog sync failed:', err.message);
        if (!getAllProducts().length) {
          setCatalogStatus('error', err.message);
        }
      });
  }

  initCatalogue({
    onStripeCheckout: handleProductCheckout,
    onOpenEnquiry: (subject) => enquiryModal.open(subject),
    onRetryCatalog: syncShopifyCatalog
  });

  initProductDetail({
    onStripeCheckout: handleProductCheckout,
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
    if (conciergeWidget.isOpen()) conciergeWidget.close();
  });

  syncShopifyCatalog();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
