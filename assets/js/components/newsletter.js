import { showToast } from './toast.js';
import { t } from '../config/i18n.js';

const STORAGE_KEY = 'mg_newsletter_subscribers';
const DISMISS_KEY = 'mg_lead_modal_dismissed_at';
const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;
const LEAD_DELAY_MS = 25000;
const LEAD_SCROLL_RATIO = 0.55;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function saveSubscriberLocally(record) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const list = Array.isArray(saved) ? saved : [];
    const normalized = record.email.toLowerCase();
    const existingIdx = list.findIndex((item) =>
      typeof item === 'string' ? item === normalized : item.email === normalized
    );
    if (existingIdx >= 0) {
      list[existingIdx] = record;
    } else {
      list.push(record);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function hasSubscribedLocally() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) && saved.length > 0;
  } catch {
    return false;
  }
}

function isWithinDismissCooldown() {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

function markLeadDismissed() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
}

async function submitSubscription(payload) {
  try {
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      return data.subscriber || payload;
    }
  } catch {
    // Fallback to local simulation when running on a static dev server without /api
  }
  return {
    ...payload,
    simulated: true,
    registeredAt: new Date().toISOString()
  };
}

function ensureLeadCaptureModal() {
  let modal = document.getElementById('lead-capture-modal');
  if (modal) return modal;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="modal-overlay" id="lead-capture-modal" role="dialog" aria-modal="true" aria-labelledby="lead-modal-heading">
      <div class="modal-card modal-card-lead">
        <button type="button" class="modal-close" id="close-lead-modal-btn" aria-label="Close modal">&times;</button>
        <p class="eyebrow" data-i18n="leadModal.eyebrow">${t('leadModal.eyebrow')}</p>
        <h3 class="section-title modal-heading" id="lead-modal-heading" data-i18n="leadModal.heading">${t('leadModal.heading')}</h3>
        <p class="lead-modal-subtitle" data-i18n="leadModal.subtitle">${t('leadModal.subtitle')}</p>
        <form id="lead-capture-form" novalidate>
          <div class="lead-form-row">
            <div class="form-field">
              <label for="lead-first-name" data-i18n="leadModal.firstNameLabel">${t('leadModal.firstNameLabel')}</label>
              <input type="text" id="lead-first-name" name="firstName" autocomplete="given-name"
                placeholder="${t('leadModal.firstNamePlaceholder')}" data-i18n-placeholder="leadModal.firstNamePlaceholder" />
            </div>
            <div class="form-field">
              <label for="lead-last-name" data-i18n="leadModal.lastNameLabel">${t('leadModal.lastNameLabel')}</label>
              <input type="text" id="lead-last-name" name="lastName" autocomplete="family-name"
                placeholder="${t('leadModal.lastNamePlaceholder')}" data-i18n-placeholder="leadModal.lastNamePlaceholder" />
            </div>
          </div>
          <div class="form-field">
            <label for="lead-email" data-i18n="leadModal.emailLabel">${t('leadModal.emailLabel')}</label>
            <input type="email" id="lead-email" name="email" autocomplete="email" required
              placeholder="${t('leadModal.emailPlaceholder')}" data-i18n-placeholder="leadModal.emailPlaceholder" />
          </div>
          <div class="form-field">
            <label data-i18n="leadModal.interestsLabel">${t('leadModal.interestsLabel')}</label>
            <div class="lead-interests-grid">
              <label class="lead-interest-pill">
                <input type="checkbox" name="interest" value="Rare Gems Vault" checked />
                <span data-i18n="leadModal.interestVault">${t('leadModal.interestVault')}</span>
              </label>
              <label class="lead-interest-pill">
                <input type="checkbox" name="interest" value="Fine Jewellery" />
                <span data-i18n="leadModal.interestFine">${t('leadModal.interestFine')}</span>
              </label>
              <label class="lead-interest-pill">
                <input type="checkbox" name="interest" value="Bespoke Sourcing" />
                <span data-i18n="leadModal.interestBespoke">${t('leadModal.interestBespoke')}</span>
              </label>
            </div>
          </div>
          <p class="newsletter-feedback" id="lead-modal-feedback" role="status" aria-live="polite"></p>
          <button type="submit" class="btn btn-primary btn-full" id="lead-modal-submit" data-i18n="leadModal.submit">${t('leadModal.submit')}</button>
          <p class="lead-modal-privacy">
            <span data-i18n="leadModal.privacyPrefix">${t('leadModal.privacyPrefix')}</span>
            <a href="/privacy-policy.html" data-i18n-href="/privacy-policy.html" data-i18n="leadModal.privacyLink">${t('leadModal.privacyLink')}</a>.
          </p>
        </form>
      </div>
    </div>
  `;

  modal = wrapper.firstElementChild;
  document.body.appendChild(modal);
  return modal;
}

/**
 * Initializes the pre-footer newsletter form, latest issue preview modal,
 * and the delayed private-dispatch lead-capture modal.
 */
export function initNewsletter({ onOverlayChange, hasActiveOverlay } = {}) {
  const form = document.getElementById('newsletter-form');
  const nameInput = document.getElementById('newsletter-name');
  const input = document.getElementById('newsletter-email');
  const feedback = document.getElementById('newsletter-feedback');
  const issueModal = document.getElementById('newsletter-issue-modal');
  const closeIssueBtn = document.getElementById('close-issue-modal-btn');
  const openIssueBtns = document.querySelectorAll('[data-open-newsletter-issue]');
  const copySubLinkBtn = document.getElementById('copy-newsletter-link-btn');

  const leadModal = ensureLeadCaptureModal();
  const closeLeadBtn = document.getElementById('close-lead-modal-btn');
  const leadForm = document.getElementById('lead-capture-form');
  const leadEmailInput = document.getElementById('lead-email');
  const leadFirstNameInput = document.getElementById('lead-first-name');
  const leadLastNameInput = document.getElementById('lead-last-name');
  const leadFeedback = document.getElementById('lead-modal-feedback');
  const leadSubmitBtn = document.getElementById('lead-modal-submit');

  let leadTriggered = false;
  let leadTimerId = null;

  function isIssueOpen() {
    return issueModal?.classList.contains('open') ?? false;
  }

  function openIssue() {
    issueModal?.classList.add('open');
    onOverlayChange?.();
  }

  function closeIssue() {
    issueModal?.classList.remove('open');
    onOverlayChange?.();
  }

  function isLeadOpen() {
    return leadModal?.classList.contains('open') ?? false;
  }

  function openLead() {
    if (!leadModal || isLeadOpen()) return;
    leadTriggered = true;
    if (leadTimerId) {
      clearTimeout(leadTimerId);
      leadTimerId = null;
    }
    leadModal.classList.add('open');
    onOverlayChange?.();
  }

  function closeLead({ recordDismiss = true } = {}) {
    if (!leadModal) return;
    leadModal.classList.remove('open');
    if (recordDismiss) markLeadDismissed();
    onOverlayChange?.();
  }

  openIssueBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openIssue();
    });
  });

  document.querySelectorAll('[data-open-lead-modal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openLead();
    });
  });

  closeIssueBtn?.addEventListener('click', closeIssue);
  issueModal?.addEventListener('click', (e) => {
    if (e.target === issueModal) closeIssue();
  });

  closeLeadBtn?.addEventListener('click', () => closeLead({ recordDismiss: true }));
  leadModal?.addEventListener('click', (e) => {
    if (e.target === leadModal) closeLead({ recordDismiss: true });
  });

  copySubLinkBtn?.addEventListener('click', async () => {
    const url = `${window.location.origin}${window.location.pathname}#newsletter`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Monthly newsletter registration link copied');
    } catch {
      showToast('Direct link: #newsletter');
    }
  });

  function setFeedback(el, message, isError = false) {
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('is-error', isError);
  }

  // Subtle delayed lead-capture trigger (25s or 55% scroll, 14-day cooldown)
  if (!hasSubscribedLocally() && !isWithinDismissCooldown()) {
    const tryAutoOpen = () => {
      if (leadTriggered || hasSubscribedLocally() || isWithinDismissCooldown()) return;
      if (hasActiveOverlay?.()) return;
      openLead();
    };

    leadTimerId = window.setTimeout(tryAutoOpen, LEAD_DELAY_MS);

    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      if (window.scrollY / scrollable >= LEAD_SCROLL_RATIO) {
        window.removeEventListener('scroll', onScroll);
        tryAutoOpen();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  leadEmailInput?.addEventListener('input', () => {
    if (leadFeedback?.textContent) setFeedback(leadFeedback, '');
  });

  leadForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = leadEmailInput?.value.trim() || '';
    const firstName = leadFirstNameInput?.value.trim() || '';
    const lastName = leadLastNameInput?.value.trim() || '';
    const interests = Array.from(leadForm.querySelectorAll('input[name="interest"]:checked')).map(
      (el) => el.value
    );

    if (!EMAIL_PATTERN.test(email)) {
      setFeedback(leadFeedback, t('newsletter.invalidEmail'), true);
      leadEmailInput?.focus();
      return;
    }

    if (leadSubmitBtn) leadSubmitBtn.disabled = true;
    const savedRecord = await submitSubscription({
      email: email.toLowerCase(),
      firstName,
      lastName,
      interests: interests.length ? interests : ['Monthly Private Dispatch'],
      source: 'lead-modal'
    });
    if (leadSubmitBtn) leadSubmitBtn.disabled = false;

    saveSubscriberLocally(savedRecord);
    markLeadDismissed();
    leadForm.reset();
    setFeedback(leadFeedback, t('newsletter.successMsg'));
    showToast(t('newsletter.successToast'));
    window.setTimeout(() => closeLead({ recordDismiss: true }), 900);
  });

  if (form && input) {
    input.addEventListener('input', () => {
      if (feedback?.textContent) {
        setFeedback(feedback, '');
      }
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const email = input.value.trim();
      const firstName = nameInput?.value.trim() || '';
      const interests = Array.from(form.querySelectorAll('input[name="interest"]:checked')).map(
        (el) => el.value
      );

      if (!EMAIL_PATTERN.test(email)) {
        setFeedback(feedback, t('newsletter.invalidEmail'), true);
        input.focus();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      const savedRecord = await submitSubscription({
        email: email.toLowerCase(),
        firstName,
        lastName: '',
        interests: interests.length ? interests : ['Monthly Private Dispatch'],
        source: 'pre-footer'
      });

      if (submitBtn) submitBtn.disabled = false;

      saveSubscriberLocally(savedRecord);
      input.value = '';
      if (nameInput) nameInput.value = '';
      setFeedback(feedback, t('newsletter.successMsg'));
      showToast(t('newsletter.successToast'));
    });
  }

  return { closeIssue, isIssueOpen, openLead, closeLead, isLeadOpen };
}
