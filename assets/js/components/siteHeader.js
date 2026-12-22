import { applyDocumentLanguage } from '../config/i18n.js';

const VAULT_NAV_ITEMS = [
  { href: '/shop.html', i18n: 'nav.fineJewellery', label: 'Fine jewellery', translateHref: true },
  { href: '#shop', i18n: 'nav.rareGems', label: 'Rare gems' },
  { href: '#rare-gems', i18n: 'nav.diamondSpectrum', label: 'Diamond spectrum' },
  { href: '#provenance', i18n: 'nav.provenance', label: 'Provenance' }
];

function configureVaultHeader(header) {
  const lockup = header.querySelector('.brand-lockup');
  if (lockup) {
    lockup.setAttribute('href', '/rare-gems.html');
    lockup.setAttribute('data-i18n-href', '/rare-gems.html');
    lockup.setAttribute('aria-label', 'Maison Gabriella Rare Gems Vault');
  }

  const brandSub = header.querySelector('.brand-sub');
  if (brandSub) {
    brandSub.setAttribute('data-i18n', 'brand.subVault');
    brandSub.textContent = 'R A R E  G E M S  ·  V A U L T';
  }

  const enquiryBtn = header.querySelector('[data-enquiry]');
  if (enquiryBtn) {
    enquiryBtn.setAttribute('data-enquiry', 'Rare Gems — Private Enquiry');
  }

  const whatsappLink = header.querySelector('.header-utility-right a[href*="wa.me"]');
  if (whatsappLink) {
    whatsappLink.setAttribute(
      'href',
      'https://wa.me/27645280800?text=Hello%20Gabrielle%2C%20I%27d%20like%20to%20discuss%20a%20rare%20gem%20enquiry.'
    );
  }

  const nav = header.querySelector('.main-nav');
  if (nav) {
    nav.setAttribute('aria-label', 'Vault Primary Navigation');
    nav.innerHTML = '';
    VAULT_NAV_ITEMS.forEach((item) => {
      const link = document.createElement('a');
      link.href = item.href;
      link.setAttribute('data-i18n', item.i18n);
      if (item.translateHref) {
        link.setAttribute('data-i18n-href', item.href);
      }
      link.textContent = item.label;
      nav.appendChild(link);
    });
  }
}

function adaptHeaderToPage(header, isMinimal) {
  const pathname = window.location.pathname;
  const isHomePage = pathname === '/' || pathname.endsWith('/index.html');

  if (isHomePage) {
    header.querySelectorAll('a[href^="/index.html#"]').forEach((link) => {
      const hash = link.getAttribute('href').slice('/index.html'.length);
      link.setAttribute('href', hash);
      link.removeAttribute('data-i18n-href');
    });
  }

  if (isMinimal || !document.getElementById('mobile-nav-drawer')) {
    header.querySelector('#mobile-menu-btn')?.remove();
  }

  if (isMinimal || !document.getElementById('cart-drawer')) {
    header.querySelector('#open-cart-btn')?.remove();
  }

  if (isMinimal || !document.getElementById('locale-modal')) {
    header.querySelector('[data-open-locale-modal]')?.remove();
  }

  if (isMinimal) {
    header.querySelector('.header-utility-left')?.remove();
    header.querySelector('.header-utility-right')?.remove();
  } else if (!document.getElementById('enquiry-modal')) {
    const enquiryBtn = header.querySelector('[data-enquiry]');
    if (enquiryBtn) {
      const mailtoLink = document.createElement('a');
      mailtoLink.href = 'mailto:info@maisongabriellajewellery.com';
      mailtoLink.className = 'header-utility-link';
      mailtoLink.setAttribute('data-i18n', 'nav.enquire');
      mailtoLink.textContent = enquiryBtn.textContent.trim() || 'Enquire';
      enquiryBtn.replaceWith(mailtoLink);
    }
  }

  header.querySelectorAll('.main-nav a').forEach((link) => {
    const href = link.getAttribute('href');
    if (href && !href.includes('#') && pathname.endsWith(href)) {
      link.setAttribute('aria-current', 'page');
    }
  });
}

async function loadSiteHeader() {
  try {
    const mountPoint = document.querySelector('[data-site-header]');
    if (!mountPoint) {
      throw new Error('Header mount point was not found.');
    }

    const response = await fetch('/assets/partials/site-header.html');
    if (!response.ok) {
      throw new Error(`Header request failed with status ${response.status}.`);
    }

    const markup = await response.text();
    const header = new DOMParser()
      .parseFromString(markup, 'text/html')
      .querySelector('header.site-header');
    if (!header) {
      throw new Error('Shared header markup was not found in the response.');
    }

    const importedHeader = document.importNode(header, true);
    const pageType = document.body?.dataset.page;
    const isMinimal = mountPoint.dataset.siteHeader === 'minimal' || pageType === 'legal';

    if (pageType === 'vault') {
      configureVaultHeader(importedHeader);
    }

    adaptHeaderToPage(importedHeader, isMinimal);
    mountPoint.replaceWith(importedHeader);
  } catch (error) {
    console.error('Unable to load the shared site header:', error);
  }

  applyDocumentLanguage();
}

export const siteHeaderReady = loadSiteHeader();
