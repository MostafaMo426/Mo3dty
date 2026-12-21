// Locale proxy: Arabic is the unprefixed default, English lives under /en.
// Requests without a locale prefix are rewritten to /ar internally so the
// address bar keeps "/" while app/[locale] renders dir="rtl" Arabic; /en/*
// passes through as English. Redundant /ar/* URLs redirect to the
// canonical unprefixed form.
//
// Locale precedence: an explicit locale prefix in the URL always wins.
// '/ar/*' redirects to the canonical unprefixed path and stamps the
// locale cookie 'ar' on that redirect so the follow-up request resolves
// Arabic; '/en/*' passes through untouched. Only a URL with NO locale
// prefix consults the remembered choice: cookie 'en' redirects to /en,
// 'ar' or no cookie rewrites to /ar. Accept-Language and IP are never
// read — Arabic stays the default for a first-time visitor.
// Static assets (anything with a file extension) are skipped by the
// matcher. The cookie name mirrors LOCALE_COOKIE in src/lib/locale.ts —
// the proxy must stay self-contained.
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const LOCALES = ['ar', 'en'] as const;
const LOCALE_COOKIE = 'mo3dty-locale';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Explicit locale in the URL always wins over the cookie. /ar/* redirects
  // to the canonical unprefixed path AND rewrites the cookie to 'ar' on the
  // redirect itself, so the follow-up request resolves Arabic instead of
  // being re-routed by a stale 'en' cookie. /en/* already passes through.
  if (pathname === '/ar' || pathname.startsWith('/ar/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/ar' ? '/' : pathname.slice(3);
    const response = NextResponse.redirect(url);
    response.cookies.set(LOCALE_COOKIE, 'ar', {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
      secure: true,
    });
    return response;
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
