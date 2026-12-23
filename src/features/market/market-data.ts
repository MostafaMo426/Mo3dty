// Market data queries: the feature's read API over src/data. Routes call
// these, never data/ directly — app → features → data is the only path.
// Every function returns the real current state (empty until the Prisma
// schema lands in the backend phase).
import type { Listing, ListingDetail } from '@/domain/types/listing';
import { isListingPublic } from '@/domain/rules/listing-visibility';
import type { EquipmentType } from '@/domain/types/equipment-type';
import type { ApprovedOwner } from '@/domain/types/user';
import { listApprovedOwners } from '@/data/owners';
import {
  getListingDetail,
  listApprovedEquipmentTypes,
  listApprovedListings,
  listFeaturedListings,
} from '@/data/listings';

export interface LandingData {
  featured: Listing[];
  types: EquipmentType[];
  owners: ApprovedOwner[];
}

export async function getLandingData(): Promise<LandingData> {
  const [featured, types, owners] = await Promise.all([
    listFeaturedListings(),
    listApprovedEquipmentTypes(),
    listApprovedOwners(),
  ]);
  return { featured, types, owners };
}

export interface BrowseData {
  listings: Listing[];
  types: EquipmentType[];
}

export async function getBrowseData(): Promise<BrowseData> {
  const [listings, types] = await Promise.all([
    listApprovedListings(),
    listApprovedEquipmentTypes(),
  ]);
  return { listings, types };
}

export async function loadListingDetail(
  id: string,
): Promise<ListingDetail | null> {
  return getListingDetail(id);
}

/** Whether a listing id resolves to something the public may see. The
 *  proxy calls this before rendering so a missing listing can answer a
 *  real 404 instead of a streamed 200. */
export async function listingIsPublic(id: string): Promise<boolean> {
  const listing = await loadListingDetail(id);
  return listing !== null && isListingPublic(listing);
}
