/**
 * Brand, contact, currency, social, Stripe, and storage configuration
 * for Maison Gabrielle Jewellery.
 */
export const SITE_CONFIG = Object.freeze({
  brandName: 'Maison Gabrielle',
  email: 'gabrielleholstenson@gmail.com',
  whatsappNumber: '27645280800',
  currency: 'AED',
  locale: 'en-US',
  cartStorageKey: 'mg_cart',
  defaultEnquirySubject: 'Private Sourcing & Jewellery Enquiry',
  stripe: {
    mode: 'demo', // Fallback if an item is not yet published in Shopify
    baseCheckoutUrl: 'https://buy.stripe.com/test_maisongabrielle',
    merchantLabel: 'Maison Gabrielle Jewellery LLC · Dubai'
  },
  shopify: {
    enabled: true,
    storeDomain: 'maison-gabrielle-pdsbc5dq.myshopify.com',
    storefrontAccessToken: 'd8862b909329194c866face895ad039b',
    apiVersion: '2025-01'
  },
  social: {
    instagramHandle: '@gabrielleholstenson',
    instagramUrl: 'https://instagram.com/gabrielleholstenson',
    instagramSalesUrl: 'https://ig.me/m/gabrielleholstenson',
    whatsappUrl: 'https://wa.me/27645280800',
    facebookUrl: 'https://facebook.com/maisongabriellejewellery',
    linkedinUrl: 'https://linkedin.com/in/gabrielleholstenson',
    pinterestUrl: 'https://pinterest.com/maisongabriellejewellery',
    tiktokUrl: 'https://tiktok.com/@gabrielleholstenson'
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
