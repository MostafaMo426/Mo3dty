// Locale plumbing shared by the proxy, the language switch and tests:
// the cookie that remembers the visitor's choice, the locale guard, and
// the pure path rewrite that keeps the current page when switching.
// Framework-free so every layer can use it.
import type { Locale } from './i18n';

export const LOCALE_COOKIE = 'mo3dty-locale';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Request header the proxy sets with the resolved locale so
 *  global-not-found — which renders outside every layout and receives no
 *  params — can pick the right language for an unmatched URL. */
export const LOCALE_HEADER = 'x-mo3dty-locale';

/** Cookie attributes shared by the client writer and the proxy's
 *  Set-Cookie, so the two can never drift apart. */
export const LOCALE_COOKIE_OPTIONS = {
  path: '/',
  maxAge: LOCALE_COOKIE_MAX_AGE,
  sameSite: 'lax',
  secure: true,
} as const;

export const LOCALES: readonly Locale[] = ['ar', 'en'];

export function isLocale(value: string): value is Locale {
  return value === 'ar' || value === 'en';
}

/** Serialize the Set-Cookie style string used by document.cookie. */
export function localeCookieValue(locale: Locale): string {
  const o = LOCALE_COOKIE_OPTIONS;
  return `${LOCALE_COOKIE}=${locale};path=${o.path};max-age=${o.maxAge};samesite=${o.sameSite}${o.secure ? ';secure' : ''}`;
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
