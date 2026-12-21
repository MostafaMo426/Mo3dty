// Tests for browse filtering and sorting.
import { describe, expect, it } from 'vitest';
import type { Listing } from '../types/listing';
import { isListingSort, searchListings, sortListings } from './listing-search';

function listing(overrides: Partial<Listing> = {}): Listing {
  return {
    id: 'l1',
    ownerId: 'o1',
    typeId: 't1',
    type: {
      id: 't1',
      slug: 'excavator',
      nameAr: 'حفار',
      nameEn: 'Excavator',
      descriptionAr: '',
      descriptionEn: '',
      photoUrl: null,
      proposedBy: 'admin',
      status: 'approved',
      rejectionReason: null,
      specFields: [],
      lowDemandFlaggedAt: null,
      createdAt: new Date('2025-01-01'),
    },
    title: 'CAT 320',
    description: '',
    city: 'Cairo',
    latitude: null,
    longitude: null,
    photos: [],
    specs: {},
    price: { perDayMinor: 50_000, perHourMinor: 8_000 },
    blockedDates: [],
    vehicle: null,
    status: 'approved',
    rejectionReason: null,
    createdAt: new Date('2025-01-01T00:00:00Z'),
    ...overrides,
  };
}

describe('searchListings', () => {
  const approved = listing({ id: 'a' });
  const draft = listing({ id: 'b', status: 'draft' });
  const pending = listing({ id: 'c', status: 'pending_approval' });
  const other = listing({
    id: 'd',
    type: { ...listing().type, id: 't2', slug: 'crane' },
    city: 'Alexandria',
  });

  it('returns only approved listings', () => {
    const result = searchListings([approved, draft, pending], {
      sort: 'newest',
    });
    expect(result.map((l) => l.id)).toEqual(['a']);
  });

  it('filters by type slug', () => {
    const result = searchListings([approved, other], {
      typeSlug: 'crane',
      sort: 'newest',
    });
    expect(result.map((l) => l.id)).toEqual(['d']);
  });

  it('filters by city case-insensitively', () => {
    const result = searchListings([approved, other], {
      city: 'cairo',
      sort: 'newest',
    });
    expect(result.map((l) => l.id)).toEqual(['a']);
  });
});

describe('sortListings', () => {
  const cheap = listing({
    id: 'cheap',
    price: { perDayMinor: 10_000, perHourMinor: 1_000 },
    createdAt: new Date('2025-01-03'),
  });
  const pricey = listing({
    id: 'pricey',
    price: { perDayMinor: 90_000, perHourMinor: 9_000 },
    createdAt: new Date('2025-01-01'),
  });
  const mid = listing({
    id: 'mid',
    price: { perDayMinor: 50_000, perHourMinor: 5_000 },
    createdAt: new Date('2025-01-02'),
  });
  const all = [cheap, pricey, mid];

  it('sorts by price ascending and descending', () => {
    expect(sortListings(all, 'price_asc').map((l) => l.id)).toEqual([
      'cheap',
      'mid',
      'pricey',
    ]);
    expect(sortListings(all, 'price_desc').map((l) => l.id)).toEqual([
      'pricey',
      'mid',
      'cheap',
    ]);
  });

  it('sorts newest first by creation date', () => {
    expect(sortListings(all, 'newest').map((l) => l.id)).toEqual([
      'cheap',
      'mid',
      'pricey',
    ]);
  });

  it('sorts by title', () => {
    const a = listing({ id: 'a', title: 'Alpha' });
    const z = listing({ id: 'z', title: 'Zeta' });
    expect(sortListings([z, a], 'title').map((l) => l.id)).toEqual(['a', 'z']);
  });

  it('does not mutate the input array', () => {
    const input = [pricey, cheap];
    sortListings(input, 'price_asc');
    expect(input.map((l) => l.id)).toEqual(['pricey', 'cheap']);
  });
});

describe('isListingSort', () => {
  it('accepts known sorts and rejects anything else', () => {
    expect(isListingSort('newest')).toBe(true);
    expect(isListingSort('price_asc')).toBe(true);
    expect(isListingSort('bogus')).toBe(false);
  });
});
