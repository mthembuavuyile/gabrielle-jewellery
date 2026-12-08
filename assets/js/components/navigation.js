import { SITE_CONFIG } from '../config/site.js';

/**
 * Initializes mobile navigation drawer and smart scroll-aware sticky header.
 */
export function initNavigation({
  onBeforeOpenMobileNav,
  onOverlayChange,
  onOpenEnquiry,
  hasActiveOverlay
}) {
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const closeMobileNavBtn = document.getElementById('close-mobile-nav-btn');
  const mobileEnquiryBtn = document.getElementById('mobile-nav-enquiry-btn');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const siteHeader = document.querySelector('.site-header');

  function isMobileNavOpen() {
    return mobileNavDrawer?.classList.contains('open') ?? false;
  }

  function openMobileNav() {
    onBeforeOpenMobileNav?.();
    mobileNavDrawer?.classList.add('open');
    mobileNavDrawer?.setAttribute('aria-hidden', 'false');
    mobileMenuBtn?.classList.add('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'true');
    mobileMenuBtn?.setAttribute('aria-label', 'Close navigation menu');
    drawerBackdrop?.classList.add('open');
    onOverlayChange?.();
    closeMobileNavBtn?.focus();
  }

  function closeMobileNav(returnFocus = false) {
    if (!isMobileNavOpen()) return;
    mobileNavDrawer?.classList.remove('open');
    mobileNavDrawer?.setAttribute('aria-hidden', 'true');
    mobileMenuBtn?.classList.remove('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    mobileMenuBtn?.setAttribute('aria-label', 'Open navigation menu');
    onOverlayChange?.();
    if (returnFocus) mobileMenuBtn?.focus();
  }

  mobileMenuBtn?.addEventListener('click', () => {
    if (isMobileNavOpen()) {
      closeMobileNav(true);
    } else {
      openMobileNav();
    }
  });

  closeMobileNavBtn?.addEventListener('click', () => closeMobileNav(true));

  mobileNavDrawer?.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => closeMobileNav(false));
  });

  mobileEnquiryBtn?.addEventListener('click', () => {
    closeMobileNav(false);
    onOpenEnquiry?.(SITE_CONFIG.defaultEnquirySubject);
  });

  mobileNavDrawer?.querySelectorAll('[data-mobile-nav-enquiry]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeMobileNav(false);
      onOpenEnquiry?.(SITE_CONFIG.defaultEnquirySubject);
    });
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > SITE_CONFIG.breakpoints.mobileNav && isMobileNavOpen()) {
      closeMobileNav(false);
    }
  });

  // Smart Header: hide on scroll down, reveal on scroll up
  if (siteHeader) {
    let lastScrollY = window.scrollY;
    let scrollTicking = false;

    const handleHeaderScroll = () => {
      const currentY = window.scrollY;
      const headerHeight = siteHeader.offsetHeight || 160;
      const overlayOpen = hasActiveOverlay?.() ?? false;

      siteHeader.classList.toggle('is-scrolled', currentY > 12);

      if (overlayOpen || currentY <= headerHeight) {
        siteHeader.classList.remove('is-hidden');
      } else if (currentY > lastScrollY + 6) {
        siteHeader.classList.add('is-hidden');
      } else if (currentY < lastScrollY - 6) {
        siteHeader.classList.remove('is-hidden');
      }

      lastScrollY = currentY;
      scrollTicking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!scrollTicking) {
          window.requestAnimationFrame(handleHeaderScroll);
          scrollTicking = true;
        }
      },
      { passive: true }
    );
  }

  return {
    openMobileNav,
    closeMobileNav,
    isMobileNavOpen
  };
}
