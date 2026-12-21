// Locale proxy: Arabic is the unprefixed default, English lives under /en.
// Requests without a locale prefix are rewritten to /ar internally so the
// address bar keeps "/" while app/[locale] renders dir="rtl" Arabic; /en/*
// passes through as English. Redundant /ar/* URLs redirect to the
// canonical unprefixed form. Static assets (anything with a file
// extension) are skipped by the matcher.
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const LOCALES = ['ar', 'en'] as const;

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

  const url = request.nextUrl.clone();
  url.pathname = `/ar${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
