// Browser-side theme effects: cookie persistence, data-theme repaint and
// the OS preference listener. Framework-free; called only from client code.
import { readThemeChoice, resolveTheme, themeCookieValue } from './theme';
import type { ThemePreference } from './theme';

export function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Repaint <html data-theme> for a stored choice without a reload. */
export function applyThemeChoice(choice: ThemePreference): void {
  document.documentElement.setAttribute(
    'data-theme',
    resolveTheme(choice, systemPrefersDark()),
  );
}

/** Remember the visitor's choice in the theme cookie. */
export function persistThemeChoice(choice: ThemePreference): void {
  document.cookie = themeCookieValue(choice);
}

/** Read the stored choice; 'system' when the cookie is absent or invalid. */
export function readStoredThemeChoice(): ThemePreference {
  return readThemeChoice(document.cookie);
}

/** Subscribe to OS light/dark changes; returns the unsubscribe function. */
export function subscribeSystemTheme(onChange: () => void): () => void {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}
