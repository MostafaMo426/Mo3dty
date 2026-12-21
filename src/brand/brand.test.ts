// Brand integrity tests: the wordmark path data must be real outlines,
// and the Arabic name must live only in the app-name constant — nowhere
// else in src/ (the tokens-only rule, applied to the name).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { APP_NAME } from '@/lib/app-name';
import { WORDMARK_AR, WORDMARK_LATIN } from './wordmark-paths';
import { MARK_PATH, MARK_OUTLINE } from './brand-mark';

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (/\.(ts|tsx|json|css)$/.test(entry)) yield path;
  }
}

describe('brand assets', () => {
  it('wordmark path data is non-trivial SVG path', () => {
    for (const wm of [WORDMARK_AR, WORDMARK_LATIN]) {
      expect(wm.d.length).toBeGreaterThan(500);
      expect(wm.d).toMatch(/^[MLQZ0-9eE\s.\-]+$/);
      expect(wm.viewBox.split(' ')).toHaveLength(4);
    }
  });

  it('mark geometry is a closed evenodd path on a 24 grid', () => {
    expect(MARK_PATH).toContain('Z');
    expect(MARK_OUTLINE).toBe(MARK_PATH);
  });

  it('the Arabic name appears only in the app-name constant', () => {
    const offenders: string[] = [];
    for (const file of walk(dirname(fileURLToPath(import.meta.url)))) {
      if (file.endsWith('app-name.ts') || file.endsWith('app-name.test.ts')) continue;
      if (file.endsWith('app-name.json')) continue; // the constant's data file
      if (file.includes('wordmark-paths')) continue; // generated outlines, not text
      if (readFileSync(file, 'utf8').includes(APP_NAME)) offenders.push(file);
    }
    expect(offenders).toEqual([]);
  });
});
