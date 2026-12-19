// Domain types: money movement through Paymob.
// Pure types only — this file imports nothing from React, Next.js, Prisma or the network.

import type { Money } from './booking';

/** Payment lifecycle as reported by Paymob callbacks and reconciliation. */
export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

/** Who a payout goes to; owner payouts are the only ones in phase one. */
export type PayoutParty = 'owner';

/** One leg of the owner's two-part share. */
export type PayoutHalf = 'first_half' | 'second_half';

export type PayoutStatus = 'scheduled' | 'sent' | 'paid' | 'failed' | 'cancelled';

/** The client's payment for a booking, collected via Paymob hosted checkout. */
export interface Payment {
  id: string;
  bookingId: string;
  payerId: string;
  amount: Money;
  status: PaymentStatus;
  /** Paymob identifiers for reconciliation and support. */
  paymobOrderId: string | null;
  paymobTransactionId: string | null;
  /** Paymob hosted-checkout URL the client is sent to. */
  checkoutUrl: string | null;
  paidAt: Date | null;
  createdAt: Date;
}

/** One transfer to the owner; half is sent on confirmation, half at period end. */
export interface Payout {
  id: string;
  bookingId: string;
  ownerId: string;
  party: PayoutParty;
  half: PayoutHalf;
  amount: Money;
  status: PayoutStatus;
  /** Set when the second half is released at the end of the rental period. */
  releasedAt: Date | null;
  createdAt: Date;
}

/** A refund issued to the client after a cancellation. */
export interface Refund {
  id: string;
  paymentId: string;
  bookingId: string;
  amount: Money;
  reason: string;
  paymobRefundId: string | null;
  createdAt: Date;
}
