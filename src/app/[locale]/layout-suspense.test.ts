// Regression guard: the shared layout must keep every client component
// that reads URL data (usePathname/useParams) inside <Suspense>, or
// dynamic routes fail prerendering under cacheComponents — the exact
// build break Task 1.10 hit on /[locale]/listings/[id]. Source-level
// assertion, same style as src/styles/breakpoints.test.ts.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const layoutSource = readFileSync(
  fileURLToPath(new URL('./layout.tsx', import.meta.url)),
  'utf8',
);

describe('locale layout Suspense boundaries', () => {
  it('wraps ThemeSync, SiteNav and LanguageSwitch in Suspense', () => {
    for (const component of ['ThemeSync', 'SiteNav', 'LanguageSwitch']) {
      const wrapped = new RegExp(
        `<Suspense[^>]*>\\s*<${component}\\b`,
      ).test(layoutSource);
      expect(wrapped, `${component} must render inside <Suspense>`).toBe(true);
    }
  });
});
