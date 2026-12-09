import { SITE_CONFIG } from '../config/site.js';

/**
 * Initializes the private concierge enquiry modal (Email & WhatsApp dispatch).
 */
export function initEnquiryModal({ onOverlayChange }) {
  const modal = document.getElementById('enquiry-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const form = document.getElementById('enquiry-form');
  const subjectInput = document.getElementById('enq-subject');
  const nameInput = document.getElementById('enq-name');
  const contactInput = document.getElementById('enq-contact');
  const notesInput = document.getElementById('enq-notes');
  const sendWhatsappBtn = document.getElementById('send-whatsapp-enquiry');

  function isOpen() {
    return modal?.classList.contains('open') ?? false;
  }

  function open(subjectText, prefillNotes = '') {
    if (subjectInput) {
      subjectInput.value = subjectText || SITE_CONFIG.defaultEnquirySubject;
    }
    if (prefillNotes && notesInput) {
      notesInput.value = prefillNotes;
    }
    modal?.classList.add('open');
    onOverlayChange?.();
  }

  function close() {
    modal?.classList.remove('open');
    onOverlayChange?.();
  }

  document.querySelectorAll('[data-enquiry]').forEach((btn) => {
    btn.addEventListener('click', () => open(btn.dataset.enquiry));
  });

  closeModalBtn?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const subject = subjectInput?.value || SITE_CONFIG.defaultEnquirySubject;
    const name = nameInput?.value || '';
    const contact = contactInput?.value || '';
    const notes = notesInput?.value || '';
    const body = `Name: ${name}\nContact: ${contact}\n\n${notes}`;

    window.location.href = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
      `${SITE_CONFIG.brandName} — ${subject}`
    )}&body=${encodeURIComponent(body)}`;
    close();
  });

  sendWhatsappBtn?.addEventListener('click', () => {
    const subject = subjectInput?.value || SITE_CONFIG.defaultEnquirySubject;
    const name = nameInput?.value || '';
    const notes = notesInput?.value || '';
    const text = `Hello Gabriella, I am reaching out regarding: ${subject}.\n${
      name ? `Name: ${name}\n` : ''
    }${notes}`;

    window.open(
      `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
    close();
  });

  return { open, close, isOpen };
}
