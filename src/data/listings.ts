// Data access for listings. This is the only file allowed to talk to the
// database; until the Prisma schema lands in the backend phase the
// marketplace is empty by definition, so every read returns the real
// current state: no listings, no detail. Screens render their empty and
// not-found states off these results — nothing is invented.
import type { Listing, ListingDetail } from '@/domain/types/listing';
import type { EquipmentType } from '@/domain/types/equipment-type';

/** Approved listings for the landing grid and browse results. */
export async function listApprovedListings(): Promise<Listing[]> {
  return [];
}

/** Approved listings flagged for the landing page, newest first. */
export async function listFeaturedListings(limit = 6): Promise<Listing[]> {
  void limit;
  return [];
}

/** One listing by id with its owner summary; null when absent. */
export async function getListingDetail(
  id: string,
): Promise<ListingDetail | null> {
  void id;
  return null;
}

/** Approved equipment types for the category tiles. */
export async function listApprovedEquipmentTypes(): Promise<EquipmentType[]> {
  return [];
}
