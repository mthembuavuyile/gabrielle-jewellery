import { applyDocumentLanguage } from '../config/i18n.js';
import { renderFooterPayments } from './footerPayments.js';

async function loadSiteFooter() {
  try {
    const mountPoint = document.querySelector('[data-site-footer]');
    if (!mountPoint) {
      throw new Error('Footer mount point was not found.');
    }

    const response = await fetch('/assets/partials/site-footer.html');
    if (!response.ok) {
      throw new Error(`Footer request failed with status ${response.status}.`);
    }

    const markup = await response.text();
    const footer = new DOMParser()
      .parseFromString(markup, 'text/html')
      .querySelector('footer.site-footer');
    if (!footer) {
      throw new Error('Shared footer markup was not found in the response.');
    }

    mountPoint.replaceWith(document.importNode(footer, true));
  } catch (error) {
    console.error('Unable to load the shared site footer:', error);
  }

  applyDocumentLanguage();
  renderFooterPayments();
}

export const siteFooterReady = loadSiteFooter();
