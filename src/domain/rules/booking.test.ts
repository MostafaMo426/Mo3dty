// Tests for the booking quote rule: day pricing, windows, conflicts.
import { describe, expect, it } from 'vitest';
import type { ListingPrice } from '../types/listing';
import { quoteBooking } from './booking';

const PRICE: ListingPrice = { perDayMinor: 50000 };
const NO_BLOCKS: { startDate: string; endDate: string; reason: string | null }[] = [];

describe('quoteBooking', () => {
  it('prices a single day as one day price', () => {
    const quote = quoteBooking({
      price: PRICE,
      startDate: '2026-01-01',
      endDate: '2026-01-01',
      commissionPercent: 10,
      blockedDates: NO_BLOCKS,
    });
    expect(quote).toMatchObject({ ok: true, days: 1 });
    if (quote.ok) {
      expect(quote.totals.subtotal.amountMinor).toBe(50000);
      expect(quote.totals.commission.amountMinor).toBe(5000);
      expect(quote.totals.ownerShare.amountMinor).toBe(45000);
    }
  });

  it('prices an inclusive three-day window as three days', () => {
    const quote = quoteBooking({
      price: PRICE,
      startDate: '2026-01-01',
      endDate: '2026-01-03',
      commissionPercent: 10,
      blockedDates: NO_BLOCKS,
    });
    expect(quote).toMatchObject({ ok: true, days: 3 });
    if (quote.ok) {
      expect(quote.totals.subtotal.amountMinor).toBe(150000);
      expect(quote.totals.commission.amountMinor).toBe(15000);
      expect(quote.totals.ownerShare.amountMinor).toBe(135000);
    }
  });

  it('refuses inverted windows and blocked-date overlaps', () => {
    expect(
      quoteBooking({
        price: PRICE,
        startDate: '2026-01-10',
        endDate: '2026-01-01',
        commissionPercent: 10,
        blockedDates: NO_BLOCKS,
      }),
    ).toEqual({ ok: false, reason: 'invalid_window' });
    expect(
      quoteBooking({
        price: PRICE,
        startDate: '2026-01-01',
        endDate: '2026-01-10',
        commissionPercent: 10,
        blockedDates: [{ startDate: '2026-01-05', endDate: '2026-01-06', reason: null }],
      }),
    ).toEqual({ ok: false, reason: 'date_conflict' });
  });
});
