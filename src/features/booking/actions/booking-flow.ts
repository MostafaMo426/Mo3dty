// Server actions behind the booking flow. The quote goes through the one
// data-seam function that will call the booking API — there is no second
// quote path here that could drift from it. Today the seam answers
// 'unavailable', so the flow stops on an honest message instead of a fake
// price; writes go to the same seam.
'use server';

import {
  cancelClientBooking,
  createClientBooking,
  getBookingQuote,
  getBookingVerificationWall,
  type BookingQuoteReply,
  type BookingQuoteRequest,
  type CancelBookingReply,
  type CreateBookingReply,
  type CreateBookingRequest,
} from '../booking-data';

export async function requestBookingQuote(
  input: BookingQuoteRequest,
): Promise<BookingQuoteReply> {
  return getBookingQuote(input);
}

export async function submitClientBooking(
  input: CreateBookingRequest,
): Promise<CreateBookingReply> {
  return createClientBooking(input);
}

export async function requestBookingCancellation(
  bookingId: string,
  reason: string,
): Promise<CancelBookingReply> {
  return cancelClientBooking(bookingId, reason);
}

/** The verification wall check run before the payment step renders. */
export async function requestVerificationWall() {
  return getBookingVerificationWall();
}
