import { SITE_CONFIG } from './site.js';
import { EN_DICT } from '../i18n/en.js';
import { AR_DICT } from '../i18n/ar.js';

const DICTS = { en: EN_DICT, ar: AR_DICT };
const listeners = new Set();

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

function writeCookie(name, value) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
}

function readStorage(key) {
  try {
    return localStorage.getItem(key) || '';
  } catch {
    return '';
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors
  }
}

function isLocalStaticHost() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.protocol === 'file:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
}

function detectInitialLocale() {
  if (typeof window === 'undefined') return 'en';

  const pathname = window.location.pathname || '';
  if (pathname === '/ar' || pathname.startsWith('/ar/')) {
    return 'ar';
  }

  const params = new URLSearchParams(window.location.search || '');
  const queryLang = (params.get('lang') || '').toLowerCase();
  if (queryLang === 'ar' || queryLang === 'en') {
    return queryLang;
  }

  const saved = readCookie(SITE_CONFIG.localeStorageKey) || readStorage(SITE_CONFIG.localeStorageKey);
  if (saved === 'ar' || saved === 'en') {
    return saved;
  }

  const browserLang = (navigator.languages?.[0] || navigator.language || '').toLowerCase();
  if (browserLang.startsWith('ar')) {
    return 'ar';
  }

  return SITE_CONFIG.defaultLocale || 'en';
}

function detectInitialCurrency() {
  if (typeof window === 'undefined') return 'AED';

  const params = new URLSearchParams(window.location.search || '');
  const queryCurr = (params.get('currency') || '').toUpperCase();
  if (queryCurr === 'AED' || queryCurr === 'USD') {
    return queryCurr;
  }

  const saved = (
    readCookie(SITE_CONFIG.currencyStorageKey) ||
    readStorage(SITE_CONFIG.currencyStorageKey)
  ).toUpperCase();

  if (saved === 'AED' || saved === 'USD') {
    return saved;
  }

  return SITE_CONFIG.currency || 'AED';
}

let currentLocale = detectInitialLocale();
let currentCurrency = detectInitialCurrency();

export function getLocale() {
  return currentLocale;
}

export function getCurrency() {
  return currentCurrency;
}

export function getShopifyContext() {
  return {
    language: currentLocale === 'ar' ? 'AR' : 'EN',
    country: currentCurrency === 'USD' ? 'US' : 'AE'
  };
}

export function subscribeLocale(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function resolveKey(dict, key) {
  return key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
}

export function t(key, vars = null) {
  const raw = resolveKey(DICTS[currentLocale], key) ?? resolveKey(EN_DICT, key) ?? key;
  if (!vars || typeof raw !== 'string') return raw;
  return raw.replace(/\{(\w+)\}/g, (_, token) => (vars[token] !== undefined ? vars[token] : `{${token}}`));
}

export function getLocalizedField(item, field, fallback = '') {
  if (!item) return fallback;
  if (currentLocale === 'ar') {
    return item.ar?.[field] ?? item[`${field}Ar`] ?? item[field] ?? fallback;
  }
  return item[field] ?? fallback;
}

export function buildLocalizedUrl(rawHref, locale = currentLocale) {
  if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('http') || rawHref.startsWith('mailto:')) {
    return rawHref;
  }

  const [pathAndQuery, hash] = rawHref.split('#');
  const [rawPath, rawSearch] = pathAndQuery.split('?');
  const normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const cleanPath = normalizedPath.replace(/^\/ar(?=\/|$)/, '') || '/';

  if (isLocalStaticHost()) {
    const params = new URLSearchParams(rawSearch || '');
    if (locale === 'ar') {
      params.set('lang', 'ar');
    } else {
      params.delete('lang');
    }
    const localFile = cleanPath === '/' ? '/index.html' : cleanPath;
    const q = params.toString();
    return `${localFile}${q ? `?${q}` : ''}${hash ? `#${hash}` : ''}`;
  }

  let prettyPath = cleanPath;
  if (prettyPath === '/index.html') prettyPath = '/';
  else if (prettyPath === '/rare-gems.html') prettyPath = '/rare-gems';

  const prefixed =
    locale === 'ar'
      ? prettyPath === '/'
        ? '/ar'
        : `/ar${prettyPath}`
      : prettyPath;

  return `${prefixed}${rawSearch ? `?${rawSearch}` : ''}${hash ? `#${hash}` : ''}`;
}

function syncBrowserUrlForLocale(locale) {
  if (typeof window === 'undefined' || !window.history?.replaceState || window.location.protocol === 'file:') {
    return;
  }

  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search || '');

  if (isLocalStaticHost()) {
    if (locale === 'ar') {
      params.set('lang', 'ar');
    } else {
      params.delete('lang');
    }
    const q = params.toString();
    const nextUrl = `${pathname}${q ? `?${q}` : ''}${hash || ''}`;
    window.history.replaceState({}, '', nextUrl);
    return;
  }

  const stripped = pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
  const nextPath = locale === 'ar' ? (stripped === '/' ? '/ar' : `/ar${stripped}`) : stripped;
  const nextUrl = `${nextPath}${search || ''}${hash || ''}`;
  window.history.replaceState({}, '', nextUrl);
}

export function getSwitcherLabel() {
  const langLabel = currentLocale === 'ar' ? 'عربي' : 'EN';
  return `${langLabel} · ${currentCurrency}`;
}

export function applyDocumentLanguage() {
  if (typeof document === 'undefined') return;

  const isArabic = currentLocale === 'ar';
  document.documentElement.lang = currentLocale;
  document.documentElement.dir = isArabic ? 'rtl' : 'ltr';

  const pageKey = document.body?.dataset?.page || 'home';
  if (pageKey === 'home') {
    document.title = t('meta.homeTitle');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.homeDesc'));
  } else if (pageKey === 'vault') {
    document.title = t('meta.vaultTitle');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.vaultDesc'));
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    const translated = t(key);
    if (translated !== undefined) el.textContent = translated;
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    const translated = t(key);
    if (translated !== undefined) el.innerHTML = translated;
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const translated = t(el.dataset.i18nPlaceholder);
    if (translated !== undefined) el.setAttribute('placeholder', translated);
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const translated = t(el.dataset.i18nAria);
    if (translated !== undefined) el.setAttribute('aria-label', translated);
  });

  document.querySelectorAll('[data-i18n-href]').forEach((el) => {
    el.setAttribute('href', buildLocalizedUrl(el.dataset.i18nHref, currentLocale));
  });

  const shopFootnote = document.getElementById('shop-footnote');
  if (shopFootnote) {
    shopFootnote.textContent = t(currentCurrency === 'USD' ? 'shop.footnoteUSD' : 'shop.footnoteAED');
  }

  const label = getSwitcherLabel();
  document.querySelectorAll('[data-locale-trigger-label]').forEach((el) => {
    el.textContent = label;
  });
}

export function setLocaleAndCurrency({ locale, currency } = {}) {
  const nextLocale = locale === 'ar' || locale === 'en' ? locale : currentLocale;
  const nextCurrency = currency === 'USD' || currency === 'AED' ? currency : currentCurrency;

  const localeChanged = nextLocale !== currentLocale;
  const currencyChanged = nextCurrency !== currentCurrency;

  currentLocale = nextLocale;
  currentCurrency = nextCurrency;

  writeCookie(SITE_CONFIG.localeStorageKey, currentLocale);
  writeStorage(SITE_CONFIG.localeStorageKey, currentLocale);
  writeCookie(SITE_CONFIG.currencyStorageKey, currentCurrency);
  writeStorage(SITE_CONFIG.currencyStorageKey, currentCurrency);

  syncBrowserUrlForLocale(currentLocale);
  applyDocumentLanguage();

  listeners.forEach((listener) =>
    listener({ locale: currentLocale, currency: currentCurrency, localeChanged, currencyChanged })
  );

  return { localeChanged, currencyChanged };
}
