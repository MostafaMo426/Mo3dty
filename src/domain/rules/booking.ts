// Domain rule: booking price and availability, computed before any record exists.
// Rentals are priced and booked by the day only: the quote is the day price
// times the whole days in the window. The server calls these; the browser
// only ever displays the result.
// Pure functions only: no React, Next.js, Prisma or network imports.

import type { BookingTotals } from '../types/booking';
import type { BlockedDates, ListingPrice } from '../types/listing';
import { computeBookingTotals } from './commission';
import { findDateConflict, isValidWindow, rentalDays } from './dates';

export interface BookingQuoteInput {
  price: ListingPrice;
  startDate: string;
  endDate: string;
  commissionPercent: number;
  blockedDates: BlockedDates[];
}

export type BookingQuoteResult =
  | { ok: true; totals: BookingTotals; days: number }
  | { ok: false; reason: 'invalid_window' | 'date_conflict' };

/**
 * Quote a day-priced booking: validates the window and blocked dates,
 * counts the inclusive days, prices them and applies the commission.
 * Returns a discriminated result — callers must handle the failure
 * reasons, never assume success.
 */
export function quoteBooking(input: BookingQuoteInput): BookingQuoteResult {
  if (!isValidWindow(input.startDate, input.endDate)) {
    return { ok: false, reason: 'invalid_window' };
  }
  if (findDateConflict(input.startDate, input.endDate, input.blockedDates)) {
    return { ok: false, reason: 'date_conflict' };
  }
  const days = rentalDays(input.startDate, input.endDate);
  const subtotalMinor = input.price.perDayMinor * days;
  const totals = computeBookingTotals({
    subtotalMinor,
    commissionPercent: input.commissionPercent,
  });
  return { ok: true, totals, days };
}
