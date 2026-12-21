// Typed access to the translation catalogs. This is the only file allowed
// to read src/messages/*.json — screens get strings through translate().
import ar from '@/messages/ar.json';
import en from '@/messages/en.json';

export type Locale = 'ar' | 'en';

const catalogs = { ar, en } as const;

/** Every key must exist in both catalogs; the type enforces the Arabic side. */
export type MessageKey = keyof typeof ar & keyof typeof en;

// Compile-time parity: if either catalog gains or loses a key, this
// assignment stops type-checking and `npm run typecheck` fails the build.
// The runtime test in i18n.test.ts additionally rejects empty values.
type Equal<X, Y> =
  (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2
    ? true
    : false;
const catalogKeyParity: Equal<keyof typeof ar, keyof typeof en> = true;
void catalogKeyParity;

/** Look up a string for a locale. Falls back to Arabic, then the key itself. */
export function translate(locale: Locale, key: MessageKey): string {
  const catalog = catalogs[locale] as Record<string, string>;
  return catalog[key] ?? catalogs.ar[key] ?? key;
}
