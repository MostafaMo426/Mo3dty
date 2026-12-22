// Regression guard: the shared shell must keep every client component
// that reads URL data (usePathname/useParams) inside <Suspense>, or
// dynamic routes fail prerendering under cacheComponents — the exact
// build break Task 1.10 hit on /[locale]/listings/[id]. ThemeSync lives
// in the locale layout; the header controls live in the shared
// SiteHeader used by both the layout and global-not-found. Source-level
// assertion, same style as src/styles/breakpoints.test.ts.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const layoutSource = readFileSync(
  fileURLToPath(new URL('./layout.tsx', import.meta.url)),
  'utf8',
);
const headerSource = readFileSync(
  fileURLToPath(new URL('../../components/site-header.tsx', import.meta.url)),
  'utf8',
);

describe('shell Suspense boundaries', () => {
  it('wraps ThemeSync in Suspense in the locale layout', () => {
    expect(
      /<Suspense[^>]*>\s*<ThemeSync\b/.test(layoutSource),
      'ThemeSync must render inside <Suspense>',
    ).toBe(true);
  });

  it('wraps SiteNav and LanguageSwitch in Suspense in SiteHeader', () => {
    for (const component of ['SiteNav', 'LanguageSwitch']) {
      const wrapped = new RegExp(
        `<Suspense[^>]*>\\s*<${component}\\b`,
      ).test(headerSource);
      expect(wrapped, `${component} must render inside <Suspense>`).toBe(true);
    }
  });
});
