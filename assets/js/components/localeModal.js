import { getCurrency, getLocale, setLocaleAndCurrency } from '../config/i18n.js';

/**
 * Calm Language & Market Currency modal (`EN | العربية` and `AED | USD`).
 */
export function initLocaleModal({ onOverlayChange, onPreferencesChanged, onBeforeOpen } = {}) {
  const modal = document.getElementById('locale-modal');
  const closeBtn = document.getElementById('close-locale-modal-btn');
  const applyBtn = document.getElementById('apply-locale-btn');
  const triggers = document.querySelectorAll('[data-open-locale-modal]');

  if (!modal) {
    return { open: () => {}, close: () => {}, isOpen: () => false };
  }

  let draftLocale = getLocale();
  let draftCurrency = getCurrency();

  function isOpen() {
    return modal.classList.contains('open');
  }

  function syncDraftUI() {
    modal.querySelectorAll('[data-select-locale]').forEach((btn) => {
      const active = btn.dataset.selectLocale === draftLocale;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    modal.querySelectorAll('[data-select-currency]').forEach((btn) => {
      const active = btn.dataset.selectCurrency === draftCurrency;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function open() {
    onBeforeOpen?.();
    draftLocale = getLocale();
    draftCurrency = getCurrency();
    syncDraftUI();
    modal.classList.add('open');
    onOverlayChange?.();
  }

  function close() {
    modal.classList.remove('open');
    onOverlayChange?.();
  }

  triggers.forEach((btn) => btn.addEventListener('click', open));
  closeBtn?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  modal.addEventListener('click', (e) => {
    const langBtn = e.target.closest('[data-select-locale]');
    if (langBtn) {
      draftLocale = langBtn.dataset.selectLocale;
      syncDraftUI();
      return;
    }

    const currBtn = e.target.closest('[data-select-currency]');
    if (currBtn) {
      draftCurrency = currBtn.dataset.selectCurrency;
      syncDraftUI();
    }
  });

  applyBtn?.addEventListener('click', () => {
    const result = setLocaleAndCurrency({
      locale: draftLocale,
      currency: draftCurrency
    });
    close();
    if (result.localeChanged || result.currencyChanged) {
      onPreferencesChanged?.(result);
    }
  });

  return { open, close, isOpen };
}
