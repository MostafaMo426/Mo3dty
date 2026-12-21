// Locale plumbing shared by the proxy, the language switch and tests:
// the cookie that remembers the visitor's choice, the locale guard, and
// the pure path rewrite that keeps the current page when switching.
// Framework-free so every layer can use it.
import type { Locale } from './i18n';

export const LOCALE_COOKIE = 'mo3dty-locale';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const LOCALES: readonly Locale[] = ['ar', 'en'];

export function isLocale(value: string): value is Locale {
  return value === 'ar' || value === 'en';
}

/** Serialize the Set-Cookie style string used by document.cookie. */
export function localeCookieValue(locale: Locale): string {
  return `${LOCALE_COOKIE}=${locale};path=/;max-age=${LOCALE_COOKIE_MAX_AGE};samesite=lax;secure`;
}

/**
 * Rewrite a pathname for another locale. Arabic is the unprefixed default:
 * '/en/x' -> '/x', '/' -> '/en', '/en' -> '/', '/x' -> '/en/x'. The query
 * string is the caller's concern (the switch appends window.location.search).
 */
export function pathForLocale(pathname: string, locale: Locale): string {
  let base = pathname;
  if (base === '/en' || base === '/ar') base = '/';
  else if (base.startsWith('/en/') || base.startsWith('/ar/')) {
    base = base.slice(3);
  }
  if (locale === 'ar') return base === '' ? '/' : base;
  return base === '/' ? '/en' : `/en${base}`;
}
