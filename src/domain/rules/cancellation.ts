// Domain rule: what happens to the money when a booking is cancelled.
// Client refund, owner compensation and site keep are settings copied onto
// the booking; they are separate from the commission percent.
// Pure functions only: no React, Next.js, Prisma or network imports.

import type { CancellationRecord, CancellationTerms, Money } from '../types/booking';
import { egp } from './money';

export interface CancellationSplit {
  refundAmount: Money;
  ownerAmount: Money;
  siteAmount: Money;
}

/**
 * Split a cancelled booking's total per the agreed terms.
 * The three parts always sum back to the total: the client refund and the
 * owner amount are rounded, the site keeps the remainder.
 */
export function computeCancellationSplit(
  total: Money,
  terms: CancellationTerms,
): CancellationSplit {
  const percentSum =
    terms.clientRefundPercent + terms.ownerPercent + terms.sitePercent;
  if (percentSum !== 100) {
    throw new Error(`Cancellation percents must sum to 100, got ${percentSum}`);
  }
  const totalMinor = total.amountMinor;
  const clientRefundMinor = Math.round((totalMinor * terms.clientRefundPercent) / 100);
  const ownerMinor = Math.round((totalMinor * terms.ownerPercent) / 100);
  const siteMinor = totalMinor - clientRefundMinor - ownerMinor;
  if (siteMinor < 0) {
    throw new Error('Cancellation terms exceed the booking total');
  }
  return {
    refundAmount: egp(clientRefundMinor),
    ownerAmount: egp(ownerMinor),
    siteAmount: egp(siteMinor),
  };
}

/** Build the cancellation record stored on a booking. */
export function buildCancellationRecord(input: {
  cancelledBy: CancellationRecord['cancelledBy'];
  cancelledAt: Date;
  reason: string | null;
  terms: CancellationTerms;
  total: Money;
}): CancellationRecord {
  const split = computeCancellationSplit(input.total, input.terms);
  return {
    cancelledBy: input.cancelledBy,
    cancelledAt: input.cancelledAt,
    reason: input.reason,
    terms: input.terms,
    refundAmount: split.refundAmount,
    ownerAmount: split.ownerAmount,
    siteAmount: split.siteAmount,
  };
}
