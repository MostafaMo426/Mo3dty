// Tests for the theme cookie helpers: choice parsing and system resolution.
import { describe, expect, it } from 'vitest';
import { readThemeChoice, resolveTheme, themeCookieValue, THEME_COOKIE } from './theme';

describe('resolveTheme', () => {
  it('passes explicit choices through and resolves system', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });
});

describe('readThemeChoice', () => {
  it('reads the cookie among others and defaults to system', () => {
    expect(readThemeChoice('foo=1; mo3dty-theme=dark; bar=2')).toBe('dark');
    expect(readThemeChoice('mo3dty-theme=light')).toBe('light');
    expect(readThemeChoice('mo3dty-theme=bogus')).toBe('system');
    expect(readThemeChoice('')).toBe('system');
  });
});

describe('themeCookieValue', () => {
  it('serializes a persistent same-site cookie', () => {
    expect(themeCookieValue('dark')).toContain(`${THEME_COOKIE}=dark`);
    expect(themeCookieValue('dark')).toContain('path=/');
    expect(themeCookieValue('dark')).toContain('samesite=lax');
    expect(themeCookieValue('dark')).toContain('secure');
  });
});
