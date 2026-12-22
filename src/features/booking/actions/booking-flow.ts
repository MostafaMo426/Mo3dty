// Server actions behind the booking flow. The quote path mirrors what the
// API will do: load the listing, read the commission setting, run the
// domain quote rule — and today the setting read returns null, so the
// honest answer is 'unavailable' and the flow stops with a real message
// instead of a fake price. Writes go to the data seam, which reports the
// same until the backend exists.
'use server';

import { quoteBooking } from '@/domain/rules/booking';
import type { PriceUnit } from '@/domain/types/listing';
import {
  cancelClientBooking,
  createClientBooking,
  getCommissionPercent,
  loadBookableListing,
  type BookingQuoteReply,
  type CancelBookingReply,
  type CreateBookingReply,
  type CreateBookingRequest,
} from '../booking-data';

export interface QuoteRequestInput {
  listingId: string;
  unit: PriceUnit;
  startDate: string;
  endDate: string;
  hours?: number;
}

export async function requestBookingQuote(
  input: QuoteRequestInput,
): Promise<BookingQuoteReply> {
  const listing = await loadBookableListing(input.listingId);
  if (!listing) return { status: 'rejected', reason: 'listing_unavailable' };
  const commissionPercent = await getCommissionPercent();
  if (commissionPercent === null) return { status: 'unavailable' };
  const result = quoteBooking({
    price: listing.price,
    unit: input.unit,
    startDate: input.startDate,
    endDate: input.endDate,
    hours: input.hours,
    commissionPercent,
    blockedDates: listing.blockedDates,
  });
  if (!result.ok) return { status: 'rejected', reason: result.reason };
  return { status: 'ok', totals: result.totals, unitCount: result.unitCount };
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
