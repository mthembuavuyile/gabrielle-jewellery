/**
 * Brand, contact, currency, social, Stripe, and storage configuration
 * for Maison Gabriella Jewellery.
 */
export const SITE_CONFIG = Object.freeze({
  brandName: 'Maison Gabriella',
  email: 'info@maisongabriellajewellery.com',
  whatsappNumber: '27645280800',
  currency: 'AED',
  defaultLocale: 'en',
  usdPerAed: 1 / 3.6725,
  locale: 'en-US',
  cartStorageKey: 'mg_cart',
  localeStorageKey: 'mg_locale',
  currencyStorageKey: 'mg_currency',
  defaultEnquirySubject: 'Private Sourcing & Jewellery Enquiry',
  stripe: {
    mode: 'demo', // Fallback if an item is not yet published in Shopify
    baseCheckoutUrl: 'https://buy.stripe.com/test_maisongabriella',
    merchantLabel: 'Maison Gabriella Jewellery LLC · Dubai'
  },
  shopify: {
    enabled: true,
    apiEndpoint: '/api/shopify'
  },
  social: {
    instagramHandle: '@gabrielleholstenson',
    instagramUrl: 'https://www.instagram.com/gabrielleholstenson/',
    instagramSalesUrl: 'https://ig.me/m/gabrielleholstenson',
    whatsappUrl: 'https://wa.me/27645280800',
    facebookUrl: 'https://facebook.com/maisongabriellajewellery',
    linkedinUrl: 'https://linkedin.com/in/gabriellaholstenson',
    pinterestUrl: 'https://pinterest.com/maisongabriellajewellery',
    tiktokUrl: 'https://tiktok.com/@gabriellaholstenson'
  },
  breakpoints: {
    mobileNav: 860,
    mobileWhatsapp: 768
  },
  timings: {
    toastDurationMs: 2600,
    whatsappCompactDelayMs: 5000,
    welcomePopupDelayMs: 1800
  }
});
