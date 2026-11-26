import { SITE_CONFIG } from '../config/site.js';

/**
 * Mobile floating WhatsApp button: collapses into an icon-only pill after a delay.
 */
export function initWhatsappFloat() {
  const whatsappFloat = document.querySelector('.whatsapp-float');
  if (!whatsappFloat) return;

  const mobileQuery = window.matchMedia(`(max-width: ${SITE_CONFIG.breakpoints.mobileWhatsapp}px)`);
  let compactTimer = null;

  function syncWhatsappFloat() {
    clearTimeout(compactTimer);
    whatsappFloat.classList.remove('is-compact');

    if (mobileQuery.matches) {
      compactTimer = setTimeout(() => {
        whatsappFloat.classList.add('is-compact');
      }, SITE_CONFIG.timings.whatsappCompactDelayMs);
    }
  }

  syncWhatsappFloat();

  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener('change', syncWhatsappFloat);
  } else {
    mobileQuery.addListener(syncWhatsappFloat);
  }
}
