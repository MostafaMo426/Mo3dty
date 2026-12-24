// Data access for the client booking flow: the quote the server computes,
// booking creation, the client's own booking detail and cancellation.
// Until the backend phase there is no database, no commission setting and
// no Paymob — writes report 'unavailable', reads return null/empty and a
// quote can only be priced when a commission setting exists. Nothing is
// invented and no price is ever faked.
import { quoteBooking } from '@/domain/rules/booking';
import { isListingPublic } from '@/domain/rules/listing-visibility';
import type {
  BookingTotals,
  CancellationTerms,
  ClientBookingDetail,
} from '@/domain/types/booking';
import { getListingDetail } from './listings';

/** What the booking API will answer a quote request with. */
export type BookingQuoteReply =
  | { status: 'ok'; totals: BookingTotals; days: number }
  | { status: 'rejected'; reason: string }
  | { status: 'unavailable' };

export interface BookingQuoteRequest {
  listingId: string;
  startDate: string;
  endDate: string;
}

/** The site's current commission percent; null until settings exist. */
export async function getCommissionPercent(): Promise<number | null> {
  return null;
}

/**
 * The one quote path: public-listing check, commission setting, then the
 * domain rule — the same steps the booking API will run. 'unavailable'
 * only when the commission setting does not exist yet; a rejected rule
 * result maps to its reason. When the API lands this function calls it
 * instead of computing locally.
 */
export async function getBookingQuote(
  request: BookingQuoteRequest,
): Promise<BookingQuoteReply> {
  const listing = await getListingDetail(request.listingId);
  if (!listing || !isListingPublic(listing)) {
    return { status: 'rejected', reason: 'listing_unavailable' };
  }
  const commissionPercent = await getCommissionPercent();
  if (commissionPercent === null) return { status: 'unavailable' };
  const result = quoteBooking({
    price: listing.price,
    startDate: request.startDate,
    endDate: request.endDate,
    commissionPercent,
    blockedDates: listing.blockedDates,
  });
  if (!result.ok) return { status: 'rejected', reason: result.reason };
  return { status: 'ok', totals: result.totals, days: result.days };
}

export type CreateBookingReply =
  | { status: 'created'; bookingId: string }
  | { status: 'rejected'; reason: string }
  | { status: 'unavailable' };

export interface CreateBookingRequest {
  listingId: string;
  startDate: string;
  endDate: string;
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

/**
 * Whether the booking id resolves for this requester. The proxy asks
 * before rendering so a missing booking can answer a real 404 — under
 * cacheComponents a page-level notFound() only streams inside a 200
 * shell. Scoped like the detail loader: a booking that is not yours
 * counts as missing.
 */
export async function clientBookingExists(id: string): Promise<boolean> {
  void id;
  return false;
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
