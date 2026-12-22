// Data access for the client booking flow: the quote the server computes,
// booking creation, the client's own booking detail and cancellation.
// Until the backend phase there is no database, no commission setting and
// no Paymob — every function returns the honest current state: quotes and
// writes report 'unavailable' and reads return null/empty. Nothing is
// invented and no price is ever faked.
import type {
  BookingTotals,
  CancellationTerms,
  ClientBookingDetail,
} from '@/domain/types/booking';
import type { PriceUnit } from '@/domain/types/listing';

/** What the booking API will answer a quote request with. */
export type BookingQuoteReply =
  | { status: 'ok'; totals: BookingTotals; unitCount: number }
  | { status: 'rejected'; reason: string }
  | { status: 'unavailable' };

export interface BookingQuoteRequest {
  listingId: string;
  unit: PriceUnit;
  startDate: string;
  endDate: string;
  hours?: number;
}

/** The server-computed quote for a rental window; never a browser number. */
export async function getBookingQuote(
  request: BookingQuoteRequest,
): Promise<BookingQuoteReply> {
  void request;
  return { status: 'unavailable' };
}

/** The site's current commission percent; null until settings exist. */
export async function getCommissionPercent(): Promise<number | null> {
  return null;
}

export type CreateBookingReply =
  | { status: 'created'; bookingId: string }
  | { status: 'rejected'; reason: string }
  | { status: 'unavailable' };

export interface CreateBookingRequest extends BookingQuoteRequest {
  /** The name the client typed as their contract signature. */
  signatureName: string;
}

/** Persist a booking after quote, contract and payment steps. */
export async function createClientBooking(
  request: CreateBookingRequest,
): Promise<CreateBookingReply> {
  void request;
  return { status: 'unavailable' };
}

/** One booking as its client sees it; null when absent. */
export async function getClientBookingDetail(
  id: string,
): Promise<ClientBookingDetail | null> {
  void id;
  return null;
}

/** The cancellation terms currently in force; null until settings exist. */
export async function getCancellationTerms(): Promise<CancellationTerms | null> {
  return null;
}

export type CancelBookingReply =
  | { status: 'cancelled' }
  | { status: 'unavailable' };

/** Cancel a booking on the client's behalf. */
export async function cancelClientBooking(
  id: string,
  reason: string,
): Promise<CancelBookingReply> {
  void id;
  void reason;
  return { status: 'unavailable' };
}
