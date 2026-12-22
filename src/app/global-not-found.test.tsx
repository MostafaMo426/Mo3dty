// @vitest-environment happy-dom
// Regression test for the global 404 document: it must render the
// localized not-found copy plus the shell controls (nav, language and
// theme switches) for the locale the proxy resolved — the fix for the
// streamed-empty-shell bug. Fails on commits where app/global-not-found
// does not exist.
import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { LOCALE_HEADER } from '@/lib/locale';

const requestLocale = vi.hoisted(() => ({ current: 'en' as string | null }));

vi.mock('next/headers', () => ({
  headers: async () => ({
    get: (key: string) => (key === LOCALE_HEADER ? requestLocale.current : null),
  }),
  cookies: async () => ({ get: () => undefined }),
}));

vi.mock('next/font/google', () => ({
  IBM_Plex_Sans_Arabic: () => ({ variable: 'font-ar' }),
  IBM_Plex_Sans: () => ({ variable: 'font-latin' }),
}));

vi.mock('next/navigation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/navigation')>();
  return {
    ...actual,
    usePathname: () => '/__not-found__',
    useParams: () => ({}),
    useSearchParams: () => new URLSearchParams(),
    useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  };
});

import GlobalNotFound from './global-not-found';

async function render404(locale: string | null): Promise<string> {
  requestLocale.current = locale;
  return renderToString(await GlobalNotFound());
}

describe('global-not-found', () => {
  it('renders the English document when the proxy resolved en', async () => {
    const html = await render404('en');
    expect(html).toContain('Page not found');
    expect(html).toContain('language-switch');
    expect(html).toContain('theme-switch');
    expect(html).toContain('site-header');
    expect(html).toContain('lang="en"');
    expect(html).toContain('dir="ltr"');
    expect(html).not.toContain('$RX(');
  });

  it('renders the Arabic document when the proxy resolved ar', async () => {
    const html = await render404('ar');
    expect(html).toContain('الصفحة غير موجودة');
    expect(html).toContain('language-switch');
    expect(html).toContain('site-header');
    expect(html).toContain('lang="ar"');
    expect(html).toContain('dir="rtl"');
  });

  it('falls back to Arabic when no locale signal exists', async () => {
    const html = await render404(null);
    expect(html).toContain('الصفحة غير موجودة');
    expect(html).toContain('lang="ar"');
  });
});
