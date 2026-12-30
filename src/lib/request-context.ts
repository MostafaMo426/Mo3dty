// Request plumbing shared by every API route: the request id (honouring
// an inbound x-request-id so upstream proxies and this app share one
// trace), the locale cookie reader, and the session cookie name. All
// pure functions on the Web Request API — no Next.js, no framework.
// The API is excluded from the locale proxy, so the locale here comes
// only from the mo3dty-locale cookie the site already sets; Arabic is
// the default, matching the product rule.
import type { Locale } from './i18n';
import { isLocale, LOCALE_COOKIE } from './locale';

export const REQUEST_ID_HEADER = 'x-request-id';

/** Session cookie written by the auth flow (phase 3); the request
 *  context reads it so session and role are populated once login
 *  exists. Until then no request carries it and every context is
 *  anonymous — which is the true state, not a stub. */
export const SESSION_COOKIE = 'mo3dty-session';

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._~-]{1,128}$/;

/** Inbound x-request-id when it is a safe token, otherwise a fresh
 *  uuid — the id must be log-safe and never echo arbitrary input. */
export function resolveRequestId(request: Request): string {
  const inbound = request.headers.get(REQUEST_ID_HEADER);
  return inbound && REQUEST_ID_PATTERN.test(inbound)
    ? inbound
    : crypto.randomUUID();
}

/** First value of a cookie from the raw Cookie header, or null. */
export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) {
      const raw = part.slice(eq + 1).trim();
      // A cookie is attacker-controlled input: never let bad
      // percent-encoding throw out of the request path — fall back to
      // the raw value; a lookup simply will not match it.
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return null;
}

/** API locale: the remembered site choice, Arabic when absent or
 *  invalid — the same default the proxy applies to page requests. */
export function resolveRequestLocale(request: Request): Locale {
  const value = readCookie(request, LOCALE_COOKIE);
  return value && isLocale(value) ? value : 'ar';
}

/** Best-effort client IP for rate limiting: the first x-forwarded-for
 *  hop (set by the platform proxy), then x-real-ip, else 'unknown'.
 *  Never trusted for identity — only for bucketing. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

/** Pathname only — the query string can carry user input and never
 *  belongs in a log line. */
export function requestPath(request: Request): string {
  return new URL(request.url).pathname;
}
