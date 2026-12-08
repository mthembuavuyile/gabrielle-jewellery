import { SITE_CONFIG } from '../config/site.js';
import { getCurrency, getLocale } from '../config/i18n.js';

/**
 * Converts a fallback AED price into the active display currency when Shopify
 * market pricing is not attached to the product record.
 */
export function convertDisplayAmount(amount, { currency = getCurrency(), isLiveCurrency = false } = {}) {
  const numeric = Number(amount) || 0;
  if (isLiveCurrency || currency === 'AED') {
    return numeric;
  }
  return Math.round(numeric * SITE_CONFIG.usdPerAed);
}

/**
 * Formats a numeric price in AED or USD according to the active locale.
 */
export function formatPrice(amount, options = {}) {
  const currency = options.currency || getCurrency();
  const locale = options.locale || getLocale();
  const converted = convertDisplayAmount(amount, {
    currency,
    isLiveCurrency: Boolean(options.isLiveCurrency)
  });

  const formattedNumber = converted.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  if (currency === 'USD') {
    return locale === 'ar' ? `${formattedNumber} دولار` : `USD ${formattedNumber}`;
  }

  return locale === 'ar' ? `${formattedNumber} د.إ` : `AED ${formattedNumber}`;
}

/**
 * Backward-compatible helper delegating to `formatPrice`.
 */
export function formatAED(amount, options = {}) {
  return formatPrice(amount, options);
}
