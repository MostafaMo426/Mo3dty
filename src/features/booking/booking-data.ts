// Booking data queries: the feature's read API over src/data. Routes call
// these, never data/ directly — app → features → data is the only path.
// Every function returns the real current state (unavailable/empty until
// the backend phase); no price is ever fabricated.
import type {
  ClientBookingDetail,
  CancellationTerms,
} from '@/domain/types/booking';
import type { ListingDetail } from '@/domain/types/listing';
import { isListingPublic } from '@/domain/rules/listing-visibility';
import {
  cancelClientBooking,
  createClientBooking,
  getBookingQuote,
  getCancellationTerms,
  getClientBookingDetail,
  getCommissionPercent,
  type BookingQuoteReply,
  type BookingQuoteRequest,
  type CancelBookingReply,
  type CreateBookingReply,
  type CreateBookingRequest,
} from '@/data/bookings';
import { getListingDetail } from '@/data/listings';

export {
  cancelClientBooking,
  createClientBooking,
  getBookingQuote,
  getCommissionPercent,
  type BookingQuoteReply,
  type BookingQuoteRequest,
  type CancelBookingReply,
  type CreateBookingReply,
  type CreateBookingRequest,
};

/** The listing a booking flow starts from; null when missing or not public. */
export async function loadBookableListing(
  id: string,
): Promise<ListingDetail | null> {
  const listing = await getListingDetail(id);
  return listing && isListingPublic(listing) ? listing : null;
}

export async function loadClientBookingDetail(
  id: string,
): Promise<ClientBookingDetail | null> {
  return getClientBookingDetail(id);
}

export async function loadCancellationTerms(): Promise<CancellationTerms | null> {
  return getCancellationTerms();
}
