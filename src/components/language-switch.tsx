// Language switch: Arabic and English as a segmented control beside the
// theme switch. Choosing a language rewrites the current path into the
// other locale (pathForLocale keeps the page, not the home page), records
// the choice in the locale cookie for later phases, and navigates.
'use client';

import { usePathname, useRouter } from 'next/navigation';
import type { Locale } from '@/lib/i18n';
import { LOCALES, pathForLocale } from '@/lib/locale';
import { persistLocaleChoice } from '@/lib/locale-dom';

export interface LanguageSwitchLabels {
  group: string;
  /** Native names, not translations: "العربية" stays Arabic in both locales. */
  names: Record<Locale, string>;
}

export function LanguageSwitch({
  locale,
  labels,
}: {
  locale: Locale;
  labels: LanguageSwitchLabels;
}) {
  const pathname = usePathname();
  const router = useRouter();

  function select(next: Locale) {
    if (next === locale) return;
    persistLocaleChoice(next);
    const target = pathForLocale(pathname, next);
    // Keep the query string when the current page uses one.
    const search = typeof window !== 'undefined' ? window.location.search : '';
    // Close any open modal <dialog> before navigating so the sheet does
    // not linger across the locale change.
    document
      .querySelectorAll('dialog[open]')
      .forEach((dialog) => (dialog as HTMLDialogElement).close());
    router.push(`${target}${search}`);
  }

  return (
    <div className="language-switch" role="group" aria-label={labels.group}>
      {LOCALES.map((value) => (
        <button
          key={value}
          type="button"
          className="language-switch__option"
          aria-pressed={locale === value}
          data-active={locale === value}
          onClick={() => select(value)}
        >
          {labels.names[value]}
        </button>
      ))}
    </div>
  );
}
