import { SITE_CONFIG } from '../config/site.js';

let toastTimer = null;

/**
 * Displays a transient toast notification at the bottom of the viewport.
 * @param {string} message
 */
export function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, SITE_CONFIG.timings.toastDurationMs);
}
