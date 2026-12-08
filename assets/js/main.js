import { initCatalogue } from './components/catalogue.js';
import { initProductDetail } from './components/productDetail.js';
import { initCartDrawer } from './components/cartDrawer.js';
import { initEnquiryModal } from './components/enquiryModal.js';
import { initEnquiryPopup } from './components/enquiryPopup.js';
import { initStripeModal } from './components/stripeModal.js';
import { initNavigation } from './components/navigation.js';
import { initConciergeWidget } from './components/conciergeWidget.js';
import { initNewsletter } from './components/newsletter.js';
import { showToast } from './components/toast.js';
import { clearCart, getShopifyVariantId, syncShopifyProducts } from './state/store.js';
import {
  isShopifyConfigured,
  fetchShopifyProducts,
  createShopifyCheckout
} from './services/shopify.js';

/**
 * Application bootstrap — Maison Gabrielle Jewellery (shared across both storefronts).
 */
function bootstrap() {
  const drawerBackdrop = document.getElementById('drawer-backdrop');

  let cartDrawer;
  let navigation;
  let enquiryModal;
  let enquiryPopup;
  let stripeModal;
  let newsletter;
  let conciergeWidget;

  function hasActiveOverlay() {
    return (
      (cartDrawer?.isOpen() ?? false) ||
      (navigation?.isMobileNavOpen() ?? false) ||
      (enquiryModal?.isOpen() ?? false) ||
      (stripeModal?.isOpen() ?? false) ||
      (newsletter?.isIssueOpen() ?? false)
    );
  }

  function syncOverlays() {
    const cartOpen = cartDrawer?.isOpen() ?? false;
    const navOpen = navigation?.isMobileNavOpen() ?? false;
    const blockingOpen = hasActiveOverlay();

    if (blockingOpen && enquiryPopup?.isOpen()) {
      enquiryPopup.close();
    }

    drawerBackdrop?.classList.toggle('open', cartOpen || navOpen);
    document.body.classList.toggle('no-scroll', blockingOpen);
  }

  enquiryModal = initEnquiryModal({
    onOverlayChange: syncOverlays
  });

  stripeModal = initStripeModal({
    onOverlayChange: syncOverlays,
    onSuccessClearCart: clearCart
  });

  enquiryPopup = initEnquiryPopup({
    onOpenEnquiry: (subject) => enquiryModal.open(subject),
    hasActiveOverlay
  });

  async function launchShopifyCheckout(lines, fallbackFn) {
    if (!isShopifyConfigured() || !lines.length || lines.some((l) => !l.merchandiseId)) {
      fallbackFn?.();
      return;
    }

    try {
      showToast('Connecting to secure checkout…');
      const { checkoutUrl } = await createShopifyCheckout(lines);
      window.location.href = checkoutUrl;
    } catch (err) {
      console.error('Shopify checkout error:', err);
      showToast('Checkout unavailable right now — please try again or enquire directly.');
    }
  }

  cartDrawer = initCartDrawer({
    onBeforeOpen: () => navigation?.closeMobileNav(false),
    onOverlayChange: syncOverlays,
    onCheckoutEnquiry: (subject, notes) => enquiryModal.open(subject, notes),
    onStripeCartCheckout: (items, subtotal) => {
      const lines = items.map((item) => ({
        merchandiseId: getShopifyVariantId(item.id, item.variant),
        quantity: item.qty
      }));
      launchShopifyCheckout(lines, () => stripeModal.openForCart(items, subtotal));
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

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (navigation.isMobileNavOpen()) navigation.closeMobileNav(true);
    if (cartDrawer.isOpen()) cartDrawer.close();
    if (enquiryModal.isOpen()) enquiryModal.close();
    if (enquiryPopup.isOpen()) enquiryPopup.close();
    if (stripeModal.isOpen()) stripeModal.close();
    if (newsletter.isIssueOpen()) newsletter.closeIssue();
    if (conciergeWidget.isOpen()) conciergeWidget.close();
  });

  function handleProductCheckout(product, variant) {
    const merchandiseId = getShopifyVariantId(product.id, variant);
    launchShopifyCheckout(
      [{ merchandiseId, quantity: 1 }],
      () => stripeModal.openForProduct(product, variant)
    );
  }

  initCatalogue({
    onStripeCheckout: handleProductCheckout
  });

  const productDetail = initProductDetail({
    onStripeCheckout: handleProductCheckout,
    onOpenEnquiry: (subject) => enquiryModal.open(subject),
    isCatalogSyncing: isShopifyConfigured()
  });

  if (isShopifyConfigured()) {
    fetchShopifyProducts()
      .then((products) => {
        if (products.length) syncShopifyProducts(products);
      })
      .catch((err) => {
        console.warn('Shopify catalog sync skipped (using local catalogue):', err.message);
      })
      .finally(() => {
        productDetail.setSyncing(false);
      });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
