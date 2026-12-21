// Browser-side locale effects: cookie persistence for the language
// switch. Framework-free; called only from client code. Mirrors
// theme-dom.ts — the choice is remembered until account sync lands.
import type { Locale } from './i18n';
import { localeCookieValue } from './locale';

/** Remember the visitor's language choice in the locale cookie. */
export function persistLocaleChoice(locale: Locale): void {
  document.cookie = localeCookieValue(locale);
}
