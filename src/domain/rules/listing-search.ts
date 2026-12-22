// Domain rule: browse filtering and sorting for the marketplace.
// Only approved listings are ever visible — drafts, pending, rejected,
// suspended and hidden never reach a client. Pure functions only.
import type { Listing } from '../types/listing';
import { isListingPublic } from './listing-visibility';

export type ListingSort = 'newest' | 'price_asc' | 'price_desc' | 'title';

export const LISTING_SORTS: readonly ListingSort[] = [
  'newest',
  'price_asc',
  'price_desc',
  'title',
];

export function isListingSort(value: string): value is ListingSort {
  return (LISTING_SORTS as readonly string[]).includes(value);
}

export interface ListingQuery {
  /** Equipment type slug; undefined means every type. */
  typeSlug?: string;
  /** Free-text city match, case-insensitive substring. */
  city?: string;
  sort: ListingSort;
}

/** Approved listings matching the query, in the requested order. */
export function searchListings(
  listings: Listing[],
  query: ListingQuery,
): Listing[] {
  const cityNeedle = query.city?.trim().toLowerCase();
  const filtered = listings.filter((listing) => {
    if (!isListingPublic(listing)) return false;
    if (query.typeSlug && listing.type.slug !== query.typeSlug) return false;
    if (cityNeedle && !listing.city.toLowerCase().includes(cityNeedle)) {
      return false;
    }
    return true;
  });
  return sortListings(filtered, query.sort);
}

/** Order listings; never mutates the input array. */
export function sortListings(
  listings: Listing[],
  sort: ListingSort,
): Listing[] {
  const by = [...listings];
  switch (sort) {
    case 'price_asc':
      return by.sort(
        (a, b) => a.price.perDayMinor - b.price.perDayMinor,
      );
    case 'price_desc':
      return by.sort(
        (a, b) => b.price.perDayMinor - a.price.perDayMinor,
      );
    case 'title':
      return by.sort((a, b) => a.title.localeCompare(b.title));
    case 'newest':
    default:
      return by.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
  }
}
