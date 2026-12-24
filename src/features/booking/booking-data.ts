// Booking data queries: the feature's read API over src/data. Routes call
// these, never data/ directly — app → features → data is the only path.
// Every function returns the real current state (unavailable/empty until
// the backend phase); no price is ever fabricated.
import type {
  ClientBookingDetail,
  CancellationTerms,
} from '@/domain/types/booking';
import type { ListingDetail } from '@/domain/types/listing';
import type { VerificationBlock } from '@/domain/types/verification';
import { isListingPublic } from '@/domain/rules/listing-visibility';
import { verificationBlock } from '@/domain/rules/verification';
import { getRenterVerification } from '@/data/verification';
import {
  cancelClientBooking,
  createClientBooking,
  getBookingQuote,
  getCancellationTerms,
  getClientBookingDetail,
  clientBookingExists,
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

/**
 * Whether the booking resolves for this requester. The proxy calls this
 * before rendering so a missing booking answers a real 404 instead of a
 * streamed 200 under cacheComponents.
 */
export async function clientBookingVisible(id: string): Promise<boolean> {
  return clientBookingExists(id);
}

export async function loadCancellationTerms(): Promise<CancellationTerms | null> {
  return getCancellationTerms();
}

/**
 * The one verification check in front of payment: the first required
 * document that is missing, waiting, rejected or expired — or null when
 * the renter may pay. The wall is a wall; no screen keeps its own copy.
 */
export async function getBookingVerificationWall(): Promise<VerificationBlock | null> {
  return verificationBlock(await getRenterVerification(), new Date());
}
