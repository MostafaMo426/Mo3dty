// Data access for the owner area: the signed-in owner's listings,
// bookings, earnings and the listing-form write path. Like listings.ts,
// the marketplace has no records until the backend phase, so every read
// returns the real current state and every write reports honestly that
// persistence is not wired yet — nothing is invented or faked.
import type { Listing } from '@/domain/types/listing';
import type {
  OwnerBooking,
  OwnerBookingDetail,
  OwnerEarnings,
} from '@/domain/types/booking';
import type { ListingDraftInput } from '@/domain/rules/listing-draft';
import { egp } from '@/domain/rules/money';

/** The outcome of a listing-form submit; 'unavailable' until Prisma lands. */
export type SaveListingResult =
  | { status: 'saved'; id: string }
  | { status: 'unavailable' };

/** The owner's own listings with their review status. */
export async function listMyListings(): Promise<Listing[]> {
  return [];
}

/** Bookings where the owner is the equipment provider, newest first. */
export async function listOwnerBookings(): Promise<OwnerBooking[]> {
  return [];
}

/** One owner booking with contract, payment and payout records. */
export async function getOwnerBookingDetail(
  id: string,
): Promise<OwnerBookingDetail | null> {
  void id;
  return null;
}

/**
 * Whether the booking id resolves on the owner's side. The proxy asks
 * before rendering so a missing booking can answer a real 404 — under
 * cacheComponents a page-level notFound() only streams inside a 200
 * shell. Scoped like the detail loader.
 */
export async function ownerBookingExists(id: string): Promise<boolean> {
  void id;
  return false;
}

/** Money the owner has been paid out and money still pending release. */
export async function getOwnerEarnings(): Promise<OwnerEarnings> {
  return { paidOut: egp(0), pending: egp(0) };
}

/**
 * Persist a validated listing draft. The schema and storage arrive with
 * the backend phase, so today this always reports 'unavailable' rather
 * than pretending a save happened.
 */
export async function saveListingDraft(
  draft: ListingDraftInput,
  intent: 'draft' | 'submit',
): Promise<SaveListingResult> {
  void draft;
  void intent;
  return { status: 'unavailable' };
}
