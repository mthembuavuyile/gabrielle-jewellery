import { SITE_CONFIG } from '../config/site.js';

const SESSION_KEY = 'mg_welcome_enquiry_seen';

/**
 * Non-intrusive Immediate Enquiry Options Tray.
 * Slides in gently in the bottom-left corner without dimming the page or
 * locking scroll, immediately showing quick enquiry, WhatsApp, Instagram sales,
 * Stripe, and newsletter options. Can be reopened anytime via `[data-open-welcome-popup]`.
 */
export function initEnquiryPopup({ onOpenEnquiry, hasActiveOverlay }) {
  const popup = document.getElementById('welcome-enquiry-popup');
  if (!popup) {
    return { open: () => {}, close: () => {}, isOpen: () => false };
  }

  const closeBtn = document.getElementById('close-welcome-popup-btn');
  const dismissBtn = document.getElementById('dismiss-welcome-popup-btn');
  let autoTimer = null;

  function isOpen() {
    return popup.classList.contains('open');
  }

  function markSeen() {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }

  function open() {
    clearTimeout(autoTimer);
    popup.classList.add('open');
    popup.setAttribute('aria-hidden', 'false');
  }

  function close() {
    markSeen();
    popup.classList.remove('open');
    popup.setAttribute('aria-hidden', 'true');
  }

  closeBtn?.addEventListener('click', close);
  dismissBtn?.addEventListener('click', close);

  popup.addEventListener('click', (e) => {
    const option = e.target.closest('[data-popup-action]');
    if (!option) return;

    const action = option.dataset.popupAction;
    const subject = option.dataset.popupSubject;
    const target = option.dataset.popupTarget;

    if (action === 'enquiry') {
      close();
      onOpenEnquiry?.(subject || SITE_CONFIG.defaultEnquirySubject);
    } else if (action === 'scroll' && target) {
      close();
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    } else if (action === 'external') {
      markSeen();
      close();
    }
  });

  document.querySelectorAll('[data-open-welcome-popup]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (isOpen()) {
        close();
      } else {
        open();
      }
    });
  });

  // Gently slide in once per session without interrupting reading or scrolling
  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    alreadySeen = false;
  }

  if (!alreadySeen) {
    autoTimer = setTimeout(() => {
      if (!hasActiveOverlay?.()) {
        open();
      }
    }, SITE_CONFIG.timings.welcomePopupDelayMs);
  }

  return { open, close, isOpen };
}
