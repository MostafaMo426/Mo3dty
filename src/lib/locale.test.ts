// Tests for the locale path rewrite: the language switch must keep the
// current page, Arabic stays unprefixed, English lives under /en.
import { describe, expect, it } from 'vitest';
import { isLocale, LOCALE_COOKIE, pathForLocale } from './locale';

describe('pathForLocale', () => {
  it('maps the Arabic home to the English home and back', () => {
    expect(pathForLocale('/', 'en')).toBe('/en');
    expect(pathForLocale('/en', 'ar')).toBe('/');
  });

  it('keeps the current page when switching languages', () => {
    expect(pathForLocale('/design-system', 'en')).toBe('/en/design-system');
    expect(pathForLocale('/en/design-system', 'ar')).toBe('/design-system');
    expect(pathForLocale('/design-system/breakpoints', 'en')).toBe(
      '/en/design-system/breakpoints',
    );
  });

  it('is idempotent for the locale already active', () => {
    expect(pathForLocale('/', 'ar')).toBe('/');
    expect(pathForLocale('/en', 'en')).toBe('/en');
    expect(pathForLocale('/en/x', 'en')).toBe('/en/x');
  });

  it('normalizes redundant locale prefixes', () => {
    expect(pathForLocale('/ar/design-system', 'en')).toBe('/en/design-system');
    expect(pathForLocale('/ar', 'en')).toBe('/en');
  });
});

describe('isLocale', () => {
  it('accepts only the two shipped locales', () => {
    expect(isLocale('ar')).toBe(true);
    expect(isLocale('en')).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(isLocale('')).toBe(false);
  });
});

describe('LOCALE_COOKIE', () => {
  it('is a stable non-empty name', () => {
    expect(LOCALE_COOKIE.length).toBeGreaterThan(0);
  });
});
