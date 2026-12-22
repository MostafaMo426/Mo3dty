// Locale-aware formatting: dates, times and money all go through Intl
// with the locale's region tag, so digits, month names and separators
// follow the active language. The currency is fixed to EGP — callers pass
// the amount in Egyptian pounds and never a currency code.
import type { Locale } from './i18n';
import { EGP_MINOR_PER_MAJOR } from '@/domain/rules/money';

/** BCP-47 tag per locale: Egypt region keeps EGP formatting in both. */
const INTL_TAG: Record<Locale, string> = {
  ar: 'ar-EG',
  en: 'en-EG',
};

/** Every wall-clock time in the product is Cairo time. Pinned explicitly
 *  so server renders (UTC) and client renders agree. */
export const APP_TIME_ZONE = 'Africa/Cairo';

export const CURRENCY_EGP = 'EGP';

export function intlLocale(locale: Locale): string {
  return INTL_TAG[locale];
}

/** Short date in the locale's convention, e.g. ١٢ مارس ٢٠٢٥ / 12 Mar 2025. */
export function formatDate(locale: Locale, date: Date | number): string {
  return new Intl.DateTimeFormat(INTL_TAG[locale], {
    timeZone: APP_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

/** Time of day in the locale's convention, e.g. ٣:٤٥ م / 3:45 PM. */
export function formatTime(locale: Locale, date: Date | number): string {
  return new Intl.DateTimeFormat(INTL_TAG[locale], {
    timeZone: APP_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
}

/** Combined date and time for bookings and audit timestamps. */
export function formatDateTime(locale: Locale, date: Date | number): string {
  return new Intl.DateTimeFormat(INTL_TAG[locale], {
    timeZone: APP_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date));
}

/** Today's date in Cairo, split for calendars and "member since" labels. */
export function cairoToday(now = new Date()): {
  iso: string;
  year: number;
  month: number;
} {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    iso: `${get('year')}-${get('month')}-${get('day')}`,
    year: Number(get('year')),
    month: Number(get('month')),
  };
}

/** Money stored as integer piasters (ListingPrice, Money.amountMinor). */
export function formatPriceMinor(locale: Locale, amountMinor: number): string {
  return formatPrice(locale, amountMinor / EGP_MINOR_PER_MAJOR);
}

/** Money in Egyptian pounds: "١٬٢٣٤٫٥٠ ج.م.‏" / "EGP 1,234.50". */
export function formatPrice(locale: Locale, amount: number): string {
  return new Intl.NumberFormat(INTL_TAG[locale], {
    style: 'currency',
    currency: CURRENCY_EGP,
  }).format(amount);
}
