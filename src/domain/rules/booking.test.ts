// Tests for the booking quote rule: units, pricing, commission, conflicts.
import { describe, expect, it } from 'vitest';
import type { ListingPrice } from '../types/listing';
import { billableUnits, quoteBooking, unitPriceMinor } from './booking';

const PRICE: ListingPrice = { perDayMinor: 50000, perHourMinor: 8000 };
const NO_BLOCKS: { startDate: string; endDate: string; reason: string | null }[] = [];

describe('quoteBooking', () => {
  it('prices daily bookings by inclusive days', () => {
    const quote = quoteBooking({
      price: PRICE,
      unit: 'day',
      startDate: '2026-01-01',
      endDate: '2026-01-03',
      commissionPercent: 10,
      blockedDates: NO_BLOCKS,
    });
    expect(quote).toMatchObject({ ok: true, unitCount: 3 });
    if (quote.ok) {
      expect(quote.totals.subtotal.amountMinor).toBe(150000);
      expect(quote.totals.commission.amountMinor).toBe(15000);
      expect(quote.totals.ownerShare.amountMinor).toBe(135000);
    }
  });

  it('prices hourly bookings by whole hours', () => {
    const quote = quoteBooking({
      price: PRICE,
      unit: 'hour',
      startDate: '2026-01-01',
      endDate: '2026-01-01',
      hours: 5,
      commissionPercent: 10,
      blockedDates: NO_BLOCKS,
    });
    expect(quote).toMatchObject({ ok: true, unitCount: 5 });
    if (quote.ok) expect(quote.totals.subtotal.amountMinor).toBe(40000);
  });

  it('accepts hours up to the window maximum and rejects one hour over', () => {
    // A one-day window bills at most 24 hours.
    const atMax = quoteBooking({
      price: PRICE,
      unit: 'hour',
      startDate: '2026-01-01',
      endDate: '2026-01-01',
      hours: 24,
      commissionPercent: 10,
      blockedDates: NO_BLOCKS,
    });
    expect(atMax).toMatchObject({ ok: true, unitCount: 24 });
    expect(
      quoteBooking({
        price: PRICE,
        unit: 'hour',
        startDate: '2026-01-01',
        endDate: '2026-01-01',
        hours: 25,
        commissionPercent: 10,
        blockedDates: NO_BLOCKS,
      }),
    ).toEqual({ ok: false, reason: 'hours_exceed_window' });
  });

  it('still prices a multi-day hourly window by the hours asked', () => {
    const quote = quoteBooking({
      price: PRICE,
      unit: 'hour',
      startDate: '2026-01-01',
      endDate: '2026-01-03',
      hours: 5,
      commissionPercent: 10,
      blockedDates: NO_BLOCKS,
    });
    expect(quote).toMatchObject({ ok: true, unitCount: 5 });
    if (quote.ok) expect(quote.totals.subtotal.amountMinor).toBe(40000);
  });

  it('refuses conflicts and bad input instead of quoting', () => {
    const blocked = [{ startDate: '2026-01-02', endDate: '2026-01-04', reason: null }];
    expect(
      quoteBooking({
        price: PRICE,
        unit: 'day',
        startDate: '2026-01-01',
        endDate: '2026-01-10',
        commissionPercent: 10,
        blockedDates: blocked,
      }),
    ).toEqual({ ok: false, reason: 'date_conflict' });
    expect(
      quoteBooking({
        price: PRICE,
        unit: 'hour',
        startDate: '2026-01-01',
        endDate: '2026-01-01',
        commissionPercent: 10,
        blockedDates: NO_BLOCKS,
      }),
    ).toEqual({ ok: false, reason: 'invalid_hours' });
  });
});

describe('unit helpers', () => {
  it('picks the price for the unit and counts billable units', () => {
    expect(unitPriceMinor(PRICE, 'day')).toBe(50000);
    expect(unitPriceMinor(PRICE, 'hour')).toBe(8000);
    expect(
      billableUnits({ unit: 'day', startDate: '2026-01-01', endDate: '2026-01-02' }),
    ).toBe(2);
    expect(
      billableUnits({ unit: 'hour', startDate: '2026-01-01', endDate: '2026-01-01', hours: 3 }),
    ).toBe(3);
  });
});
