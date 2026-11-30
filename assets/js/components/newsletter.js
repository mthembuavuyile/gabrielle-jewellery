import { showToast } from './toast.js';

const STORAGE_KEY = 'mg_newsletter_subscribers';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Initializes the monthly newsletter registration form and newsletter edition links.
 */
export function initNewsletter({ onOverlayChange } = {}) {
  const form = document.getElementById('newsletter-form');
  const nameInput = document.getElementById('newsletter-name');
  const input = document.getElementById('newsletter-email');
  const feedback = document.getElementById('newsletter-feedback');
  const issueModal = document.getElementById('newsletter-issue-modal');
  const closeIssueBtn = document.getElementById('close-issue-modal-btn');
  const openIssueBtns = document.querySelectorAll('[data-open-newsletter-issue]');
  const copySubLinkBtn = document.getElementById('copy-newsletter-link-btn');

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

  openIssueBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openIssue();
    });
  });

  closeIssueBtn?.addEventListener('click', closeIssue);
  issueModal?.addEventListener('click', (e) => {
    if (e.target === issueModal) closeIssue();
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

  if (!form || !input) {
    return { closeIssue, isIssueOpen };
  }

  function setFeedback(message, isError = false) {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.classList.toggle('is-error', isError);
  }

  input.addEventListener('input', () => {
    if (feedback?.textContent) {
      setFeedback('');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = input.value.trim();
    const name = nameInput?.value.trim() || '';
    const interests = Array.from(form.querySelectorAll('input[name="interest"]:checked')).map(
      (el) => el.value
    );

    if (!EMAIL_PATTERN.test(email)) {
      setFeedback('Please enter a valid email address for monthly updates.', true);
      input.focus();
      return;
    }

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const list = Array.isArray(saved) ? saved : [];
      const normalized = email.toLowerCase();

      const existingIdx = list.findIndex((item) =>
        typeof item === 'string' ? item === normalized : item.email === normalized
      );

      const record = {
        email: normalized,
        name,
        interests: interests.length ? interests : ['Monthly Private Dispatch'],
        registeredAt: new Date().toISOString()
      };

      if (existingIdx >= 0) {
        list[existingIdx] = record;
      } else {
        list.push(record);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    input.value = '';
    if (nameInput) nameInput.value = '';
    const greeting = name ? `Thank you, ${name}` : 'Thank you';
    setFeedback(
      `${greeting} — you are registered for Maison Gabrielle's monthly newsletter updates.`
    );
    showToast('Registered for Monthly Newsletter Updates');
  });

  return { closeIssue, isIssueOpen };
}
