import { SITE_CONFIG } from '../config/site.js';

/**
 * Formats a numeric price in UAE dirhams (e.g. "AED 4,299.00").
 * @param {number} amount
 * @returns {string}
 */
export function formatAED(amount) {
  return (
    SITE_CONFIG.currency +
    ' ' +
    amount.toLocaleString(SITE_CONFIG.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  );
}
