// Owner data queries: the feature's read API over src/data. Routes call
// these, never data/ directly — app → features → data is the only path.
// Every function returns the real current state (empty until the Prisma
// schema lands in the backend phase).
import type { Listing } from '@/domain/types/listing';
import type {
  OwnerBooking,
  OwnerBookingDetail,
  OwnerEarnings,
} from '@/domain/types/booking';
import type { EquipmentType } from '@/domain/types/equipment-type';
import type { SaveListingResult } from '@/data/owner';
import type { ListingDraftInput } from '@/domain/rules/listing-draft';
import {
  getOwnerBookingDetail,
  getOwnerEarnings,
  listMyListings,
  listOwnerBookings,
  saveListingDraft,
} from '@/data/owner';
import { listApprovedEquipmentTypes } from '@/data/listings';

export interface OwnerDashboardData {
  listings: Listing[];
  bookings: OwnerBooking[];
  earnings: OwnerEarnings;
}

export async function getOwnerDashboardData(): Promise<OwnerDashboardData> {
  const [listings, bookings, earnings] = await Promise.all([
    listMyListings(),
    listOwnerBookings(),
    getOwnerEarnings(),
  ]);
  return { listings, bookings, earnings };
}

/** One owner booking with contract, payment and payout records. */
export async function loadOwnerBookingDetail(
  id: string,
): Promise<OwnerBookingDetail | null> {
  return getOwnerBookingDetail(id);
}

export interface ListingFormData {
  /** Approved catalog types the owner can pick from. */
  types: EquipmentType[];
}

export async function getListingFormData(): Promise<ListingFormData> {
  return { types: await listApprovedEquipmentTypes() };
}

/** Persist a listing draft or submit it for approval. */
export async function saveOwnerListing(
  draft: ListingDraftInput,
  intent: 'draft' | 'submit',
): Promise<SaveListingResult> {
  return saveListingDraft(draft, intent);
}
