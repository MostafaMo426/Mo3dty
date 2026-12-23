// Domain types: a rental agreement between a client and an owner.
// Pure types only — this file imports nothing from React, Next.js, Prisma or the network.

import type { PriceUnit } from './listing';
import type { Contract } from './contract';
import type { Payment, Payout } from './payment';

/** Booking lifecycle; booking is instant, so 'confirmed' is set at creation. */
export type BookingStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'expired';

/** Who cancelled; drives the refund split. */
export type CancelledBy = 'client' | 'owner' | 'admin' | 'system';

/** Money in piasters (smallest EGP unit); the server computes every figure. */
export interface Money {
  amountMinor: number;
  currency: 'EGP';
}

/** The money split frozen onto a booking at creation time. */
export interface BookingTotals {
  /** Base rental price before commission. */
  subtotal: Money;
  /** Site commission percentage copied from settings at creation, e.g. 10. */
  commissionPercent: number;
  commission: Money;
  /** What the owner receives overall across both payout halves. */
  ownerShare: Money;
  /** What the client pays in total. */
  total: Money;
}

/** Refund split applied when a client cancels; percentages come from settings. */
export interface CancellationTerms {
  /** Percent returned to the client, e.g. 90. */
  clientRefundPercent: number;
  /** Percent paid to the owner as compensation, e.g. 5. */
  ownerPercent: number;
  /** Percent kept by the site, e.g. 5. */
  sitePercent: number;
}

export interface CancellationRecord {
  cancelledBy: CancelledBy;
  cancelledAt: Date;
  reason: string | null;
  terms: CancellationTerms;
  refundAmount: Money;
  ownerAmount: Money;
  siteAmount: Money;
}

export interface Booking {
  id: string;
  listingId: string;
  clientId: string;
  ownerId: string;
  unit: PriceUnit;
  /** Inclusive rental window, ISO dates (YYYY-MM-DD). */
  startDate: string;
  endDate: string;
  /** For hourly bookings: whole hours reserved. */
  hours: number | null;
  totals: BookingTotals;
  status: BookingStatus;
  contractId: string | null;
  paymentId: string | null;
  cancellation: CancellationRecord | null;
  createdAt: Date;
}

/** The person on the other side of a booking, as the owner sees them. */
export interface BookingCounterparty {
  id: string;
  name: string;
}

/** A booking row on the owner dashboard: the booking plus display context. */
export interface OwnerBooking extends Booking {
  listingTitle: string;
  client: BookingCounterparty;
}

/** Everything the owner booking detail screen needs in one record. */
export interface OwnerBookingDetail {
  booking: OwnerBooking;
  contract: Contract | null;
  payment: Payment | null;
  payouts: Payout[];
}

/** What the owner has earned so far; zero is the honest empty answer. */
export interface OwnerEarnings {
  /** Money already released to the owner. */
  paidOut: Money;
  /** Money earned but not yet released (second halves pending). */
  pending: Money;
}

/** A booking as the client sees it on their detail and confirmation screens. */
export interface ClientBookingDetail {
  booking: Booking;
  listingTitle: string;
  contract: Contract | null;
  payment: Payment | null;
}
