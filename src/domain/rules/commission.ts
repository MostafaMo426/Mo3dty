// Domain rule: the site commission and the owner share, computed server-side.
// The commission percent is a setting copied onto every booking at creation.
// Pure functions only: no React, Next.js, Prisma or network imports.

import type { BookingTotals, Money } from '../types/booking';
import { egp, percentOf, subtractMoney } from './money';

export interface BookingPriceInput {
  /** Rental price before commission, in minor units. */
  subtotalMinor: number;
  /** Commission percent copied from settings, e.g. 10. */
  commissionPercent: number;
}

/**
 * Split a booking total into commission and owner share.
 * The client pays `total`; the site keeps `commission`; the owner receives
 * `ownerShare` across two payouts. All figures are server-computed.
 */
export function computeBookingTotals(input: BookingPriceInput): BookingTotals {
  const subtotal = egp(input.subtotalMinor);
  const commission = percentOf(subtotal, input.commissionPercent);
  const ownerShare = subtractMoney(subtotal, commission);
  return {
    subtotal,
    commissionPercent: input.commissionPercent,
    commission,
    ownerShare,
    total: subtotal,
  };
}

/** Split the owner share into the two payout halves (half each, rounded). */
export function splitOwnerShare(ownerShare: Money): { firstHalf: Money; secondHalf: Money } {
  const firstHalfMinor = Math.round(ownerShare.amountMinor / 2);
  const firstHalf = egp(firstHalfMinor);
  return {
    firstHalf,
    secondHalf: egp(ownerShare.amountMinor - firstHalfMinor),
  };
}
