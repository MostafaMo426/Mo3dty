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
import type {
  RegisteredDriver,
  RegisteredVehicle,
} from '@/domain/types/verification';
import type { SaveListingResult } from '@/data/owner';
import type { ListingDraftInput } from '@/domain/rules/listing-draft';
import {
  getOwnerBookingDetail,
  ownerBookingExists,
  getOwnerEarnings,
  listMyListings,
  listOwnerBookings,
  saveListingDraft,
} from '@/data/owner';
import { listApprovedEquipmentTypes } from '@/data/listings';
import { listOwnerDrivers, listOwnerVehicles } from '@/data/verification';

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

/**
 * Whether the booking resolves on the owner's side. The proxy calls this
 * before rendering so a missing booking answers a real 404 instead of a
 * streamed 200 under cacheComponents.
 */
export async function ownerBookingVisible(id: string): Promise<boolean> {
  return ownerBookingExists(id);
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

/** The owner's registered vehicles, one row per vehicle. */
export async function getOwnerVehicles(): Promise<RegisteredVehicle[]> {
  return listOwnerVehicles();
}

/** The owner's registered drivers, one row per driver. */
export async function getOwnerDrivers(): Promise<RegisteredDriver[]> {
  return listOwnerDrivers();
}
