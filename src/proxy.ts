// Locale proxy: Arabic is the unprefixed default, English lives under /en.
// Requests without a locale prefix are rewritten to /ar internally so the
// address bar keeps "/" while app/[locale] renders dir="rtl" Arabic.
//
// Locale precedence: an explicit locale prefix in the URL always wins and
// is remembered — '/ar/*' redirects to the canonical unprefixed path and
// stamps the locale cookie 'ar' on that redirect so the follow-up request
// resolves Arabic; '/en/*' passes through and stamps 'en' the same way.
// Only a URL with NO locale prefix consults the remembered choice: cookie
// 'en' redirects to /en, 'ar' or no cookie rewrites to /ar. Accept-Language
// and IP are never read — Arabic stays the default for a first-time
// visitor. Static assets (anything with a file extension) are skipped by
// the matcher. Cookie name and attributes come from src/lib/locale.ts.
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { LOCALE_COOKIE, LOCALE_COOKIE_OPTIONS, LOCALE_HEADER } from './lib/locale';
import type { Locale } from './lib/i18n';
import { listingIsPublic } from './features/market/market-data';
import { clientBookingVisible } from './features/booking/booking-data';
import { ownerBookingVisible } from './features/owner/owner-data';

// Matches /listings/<id> and /listings/<id>/book, with or without /en.
// /ar/* redirects to the unprefixed form first, so it is covered on the
// follow-up request.
const LISTING_DETAIL_PATH = /^\/(?:en\/)?listings\/([^/]+)(?:\/book)?\/?$/;
// Booking detail and its confirmation, client and owner sides.
const CLIENT_BOOKING_PATH = /^\/(?:en\/)?bookings\/([^/]+)(?:\/confirmation)?\/?$/;
const OWNER_BOOKING_PATH = /^\/(?:en\/)?owner\/bookings\/([^/]+)\/?$/;

// Path that matches no route, so the router serves global-not-found with
// a real 404 status and the full localized document.
const NOT_FOUND_PATH = '/__not-found__';

// Pass the resolved locale to the render as a request header so
// global-not-found — which receives no params — renders the right
// language for unmatched URLs.
function localeHeaders(request: NextRequest, locale: Locale): Headers {
  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, locale);
  return headers;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // A detail route's existence is decided here, before any rendering:
  // under cacheComponents a notFound() inside the page can only stream
  // inside an already-committed 200 shell, so the proxy is the only place
  // that can answer a real 404. A missing record rewrites to an unmatched
  // in-locale path, which renders the same localized not-found UI with a
  // true 404 status.
  const listingMatch = LISTING_DETAIL_PATH.exec(pathname);
  const clientBookingMatch = listingMatch
    ? null
    : CLIENT_BOOKING_PATH.exec(pathname);
  const ownerBookingMatch =
    listingMatch || clientBookingMatch ? null : OWNER_BOOKING_PATH.exec(pathname);
  const detailMatch = listingMatch ?? clientBookingMatch ?? ownerBookingMatch;
  if (detailMatch) {
    // A malformed percent-encoding makes decodeURIComponent throw; an id
    // that cannot be decoded cannot name a record, so it takes the same
    // not-found path as a missing one — never a 500.
    let id: string | null = null;
    try {
      id = decodeURIComponent(detailMatch[1]);
    } catch {
      id = null;
    }
    const exists =
      id !== null &&
      (listingMatch
        ? await listingIsPublic(id)
        : clientBookingMatch
          ? await clientBookingVisible(id)
          : await ownerBookingVisible(id));
    if (!exists) {
      // Same locale the request would have rendered in: /en/* is English,
      // a prefix-less path follows the remembered cookie, Arabic by default.
      const locale: Locale =
        pathname.startsWith('/en/') ||
        request.cookies.get(LOCALE_COOKIE)?.value === 'en'
          ? 'en'
          : 'ar';
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}${NOT_FOUND_PATH}`;
      return NextResponse.rewrite(url, {
        request: { headers: localeHeaders(request, locale) },
      });
    }
  }

  // Explicit /ar/* → canonical unprefixed path + cookie 'ar' on the
  // redirect, so the follow-up request resolves Arabic even when a stale
  // 'en' cookie is present.
  if (pathname === '/ar' || pathname.startsWith('/ar/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/ar' ? '/' : pathname.slice(3);
    const response = NextResponse.redirect(url);
    response.cookies.set(LOCALE_COOKIE, 'ar' satisfies Locale, LOCALE_COOKIE_OPTIONS);
    return response;
  }

  // Explicit /en/* → English, and remember the choice the same way.
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const response = NextResponse.next({
      request: { headers: localeHeaders(request, 'en') },
    });
    response.cookies.set(LOCALE_COOKIE, 'en' satisfies Locale, LOCALE_COOKIE_OPTIONS);
    return response;
  }

  // No locale prefix: the remembered cookie decides, Arabic by default.
  if (request.cookies.get(LOCALE_COOKIE)?.value === 'en') {
    const url = request.nextUrl.clone();
    url.pathname = `/en${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/ar${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url, {
    request: { headers: localeHeaders(request, 'ar') },
  });
}

export const config = {
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
