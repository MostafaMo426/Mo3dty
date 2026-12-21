// Market data queries: the feature's read API over src/data. Routes call
// these, never data/ directly — app → features → data is the only path.
// Every function returns the real current state (empty until the Prisma
// schema lands in the backend phase).
import type { Listing, ListingDetail } from '@/domain/types/listing';
import type { EquipmentType } from '@/domain/types/equipment-type';
import {
  getListingDetail,
  listApprovedEquipmentTypes,
  listApprovedListings,
  listFeaturedListings,
} from '@/data/listings';

export interface LandingData {
  featured: Listing[];
  types: EquipmentType[];
}

export async function getLandingData(): Promise<LandingData> {
  const [featured, types] = await Promise.all([
    listFeaturedListings(),
    listApprovedEquipmentTypes(),
  ]);
  return { featured, types };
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
