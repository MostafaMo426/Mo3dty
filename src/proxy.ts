// Locale proxy: Arabic is the unprefixed default, English lives under /en.
// Requests without a locale prefix are rewritten to /ar internally so the
// address bar keeps "/" while app/[locale] renders dir="rtl" Arabic; /en/*
// passes through as English. Redundant /ar/* URLs redirect to the
// canonical unprefixed form.
//
// The remembered choice: a visitor whose locale cookie is 'en' is sent to
// the /en version of whatever unprefixed path they asked for, so the
// choice survives a return visit. 'ar' or no cookie keeps the Arabic
// default — Accept-Language and IP are never consulted. The language
// switch writes the cookie before navigating, so it can never loop.
// Static assets (anything with a file extension) are skipped by the
// matcher. The cookie name mirrors LOCALE_COOKIE in src/lib/locale.ts —
// the proxy must stay self-contained.
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const LOCALES = ['ar', 'en'] as const;
const LOCALE_COOKIE = 'mo3dty-locale';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/ar' || pathname.startsWith('/ar/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/ar' ? '/' : pathname.slice(3);
    return NextResponse.redirect(url);
  }

  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
  if (hasLocale) return NextResponse.next();

  if (request.cookies.get(LOCALE_COOKIE)?.value === 'en') {
    const url = request.nextUrl.clone();
    url.pathname = `/en${pathname === '/' ? '' : pathname}`;
    return NextResponse.redirect(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/ar${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
