// Theme preference plumbing: the cookie name, the three choices, and the
// pure functions that resolve a choice to a concrete light/dark theme.
// Framework-free so the boot script, the switch and tests share one rule.
import type { ThemePreference } from '@/domain/types/user';

export const THEME_COOKIE = 'mo3dty-theme';
export const THEME_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export type { ThemePreference };

/** Resolve a stored choice to the theme actually painted. */
export function resolveTheme(
  choice: ThemePreference,
  systemPrefersDark: boolean,
): 'light' | 'dark' {
  if (choice === 'light' || choice === 'dark') return choice;
  return systemPrefersDark ? 'dark' : 'light';
}

/** Parse a cookie header (or document.cookie string) into a choice. */
export function readThemeChoice(cookieString: string): ThemePreference {
  for (const part of cookieString.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === THEME_COOKIE) {
      const value = rest.join('=');
      if (value === 'light' || value === 'dark' || value === 'system') return value;
    }
  }
  return 'system';
}

/** Serialize the Set-Cookie style string used by document.cookie. */
export function themeCookieValue(choice: ThemePreference): string {
  return `${THEME_COOKIE}=${choice};path=/;max-age=${THEME_COOKIE_MAX_AGE};samesite=lax;secure`;
}
