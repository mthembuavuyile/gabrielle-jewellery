import { showToast } from './toast.js';

const STORAGE_KEY = 'mg_newsletter_subscribers';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Initializes the pre-footer newsletter subscription form.
 */
export function initNewsletter() {
  const form = document.getElementById('newsletter-form');
  const input = document.getElementById('newsletter-email');
  const feedback = document.getElementById('newsletter-feedback');

  if (!form || !input) return;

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

    if (!EMAIL_PATTERN.test(email)) {
      setFeedback('Please enter a valid email address.', true);
      input.focus();
      return;
    }

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const list = Array.isArray(saved) ? saved : [];
      const normalized = email.toLowerCase();

      if (!list.includes(normalized)) {
        list.push(normalized);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    input.value = '';
    setFeedback('Thank you — you have been added to the Maison Gabrielle private list.');
    showToast('Subscribed to the Maison Gabrielle newsletter');
  });
}
