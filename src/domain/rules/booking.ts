// Domain rule: booking price and availability, computed before any record exists.
// The server calls these; the browser only ever displays the result.
// Pure functions only: no React, Next.js, Prisma or network imports.

import type { BookingTotals } from '../types/booking';
import type { BlockedDates, ListingPrice, PriceUnit } from '../types/listing';
import { computeBookingTotals } from './commission';
import { findDateConflict, isValidWindow, rentalDays } from './dates';

export interface BookingQuoteInput {
  price: ListingPrice;
  unit: PriceUnit;
  startDate: string;
  endDate: string;
  /** Required when unit is 'hour': whole hours reserved. */
  hours?: number;
  commissionPercent: number;
  blockedDates: BlockedDates[];
}

export type BookingQuoteResult =
  | { ok: true; totals: BookingTotals; unitCount: number }
  | {
      ok: false;
      reason: 'invalid_window' | 'invalid_hours' | 'hours_exceed_window' | 'date_conflict';
    };

/** Unit price in minor units for the chosen billing unit. */
export function unitPriceMinor(price: ListingPrice, unit: PriceUnit): number {
  return unit === 'day' ? price.perDayMinor : price.perHourMinor;
}

/** How many billable units a booking consumes. */
export function billableUnits(
  input: Pick<BookingQuoteInput, 'unit' | 'startDate' | 'endDate' | 'hours'>,
): number {
  if (input.unit === 'hour') {
    if (!input.hours || input.hours <= 0 || !Number.isInteger(input.hours)) {
      throw new Error('Hourly bookings need a positive whole number of hours');
    }
    return input.hours;
  }
  return rentalDays(input.startDate, input.endDate);
}

/**
 * Quote a booking: validates the window and blocked dates, counts units,
 * prices them and applies the commission. Returns a discriminated result —
 * callers must handle the failure reasons, never assume success.
 */
export function quoteBooking(input: BookingQuoteInput): BookingQuoteResult {
  if (!isValidWindow(input.startDate, input.endDate)) {
    return { ok: false, reason: 'invalid_window' };
  }
  if (
    input.unit === 'hour' &&
    (!input.hours || input.hours <= 0 || !Number.isInteger(input.hours))
  ) {
    return { ok: false, reason: 'invalid_hours' };
  }
  // Billable hours can never exceed the rental window: 24 per day.
  if (
    input.unit === 'hour' &&
    input.hours !== undefined &&
    input.hours > 24 * rentalDays(input.startDate, input.endDate)
  ) {
    return { ok: false, reason: 'hours_exceed_window' };
  }
  if (findDateConflict(input.startDate, input.endDate, input.blockedDates)) {
    return { ok: false, reason: 'date_conflict' };
  }
  const unitCount = billableUnits(input);
  const subtotalMinor = unitPriceMinor(input.price, input.unit) * unitCount;
  const totals = computeBookingTotals({
    subtotalMinor,
    commissionPercent: input.commissionPercent,
  });
  return { ok: true, totals, unitCount };
}
