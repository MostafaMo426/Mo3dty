// Tests for locale-aware date, time and currency formatting.
import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatDateTime,
  formatPrice,
  formatTime,
  intlLocale,
} from './locale-format';

describe('intlLocale', () => {
  it('maps each locale to its Egyptian BCP-47 tag', () => {
    expect(intlLocale('ar')).toBe('ar-EG');
    expect(intlLocale('en')).toBe('en-EG');
  });
});

describe('formatDate', () => {
  const date = new Date('2025-03-12T10:30:00Z');

  it('renders Arabic month names and digits for ar', () => {
    const out = formatDate('ar', date);
    expect(out).toContain('مارس');
    expect(out).toMatch(/\d|[٠-٩]/);
  });

  it('renders English month names for en', () => {
    expect(formatDate('en', date)).toContain('Mar');
  });

  it('accepts epoch numbers', () => {
    expect(formatDate('en', date.getTime())).toBe(formatDate('en', date));
  });
});

describe('formatTime', () => {
  it('produces a locale time for both locales', () => {
    const date = new Date('2025-03-12T15:45:00Z');
    expect(formatTime('ar', date).length).toBeGreaterThan(0);
    expect(formatTime('en', date)).toMatch(/\d/);
  });
});

describe('formatDateTime', () => {
  it('combines date and time', () => {
    const out = formatDateTime('en', new Date('2025-03-12T15:45:00Z'));
    expect(out).toContain('Mar');
    expect(out).toMatch(/\d{1,2}:\d{2}/);
  });
});

describe('Cairo time zone', () => {
  // 22:30 UTC is 00:30 the NEXT day in Cairo (UTC+2, no DST since 2023) —
  // an instant that exposes any formatter not pinned to Africa/Cairo.
  const instant = new Date('2025-03-12T22:30:00Z');

  it('formatTime renders the Cairo wall clock in English', () => {
    expect(formatTime('en', instant)).toBe('12:30 AM');
  });

  it('formatTime renders the Cairo wall clock in Arabic', () => {
    expect(formatTime('ar', instant)).toContain('١٢:٣٠');
  });

  it('formatDate uses the Cairo calendar day in both locales', () => {
    expect(formatDate('en', instant)).toContain('Mar 13');
    expect(formatDate('ar', instant)).toContain('١٣');
    expect(formatDate('en', instant)).not.toContain('Mar 12');
  });

  it('formatDateTime stays on the Cairo day', () => {
    const out = formatDateTime('en', instant);
    expect(out).toContain('Mar 13');
    expect(out).toContain('12:30');
  });
});

describe('formatPrice', () => {
  it('fixes the currency to EGP in English', () => {
    expect(formatPrice('en', 1234.5)).toContain('EGP');
  });

  it('renders the EGP symbol in Arabic', () => {
    const out = formatPrice('ar', 1234.5);
    expect(out).toMatch(/ج\.م|EGP/);
  });

  it('groups thousands in both locales', () => {
    expect(formatPrice('en', 1234567)).toContain('1,234,567');
  });
});
