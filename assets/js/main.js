import { initCatalogue } from './components/catalogue.js';
import { initCartDrawer } from './components/cartDrawer.js';
import { initEnquiryModal } from './components/enquiryModal.js';
import { initEnquiryPopup } from './components/enquiryPopup.js';
import { initStripeModal } from './components/stripeModal.js';
import { initNavigation } from './components/navigation.js';
import { initConciergeWidget } from './components/conciergeWidget.js';
import { initNewsletter } from './components/newsletter.js';
import { clearCart } from './state/store.js';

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

  cartDrawer = initCartDrawer({
    onBeforeOpen: () => navigation?.closeMobileNav(false),
    onOverlayChange: syncOverlays,
    onCheckoutEnquiry: (subject, notes) => enquiryModal.open(subject, notes),
    onStripeCartCheckout: (items, subtotal) => stripeModal.openForCart(items, subtotal)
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

  initCatalogue({
    onStripeCheckout: (product, variant) => stripeModal.openForProduct(product, variant)
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
