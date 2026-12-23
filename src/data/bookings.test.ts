// Tests for the booking quote seam: a missing or non-public listing is
// rejected before pricing, and a missing commission setting answers
// 'unavailable' — never a price. Fixtures live here, separate from the
// app database.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const listings = vi.hoisted(() => ({ getListingDetail: vi.fn() }));
vi.mock('./listings', () => listings);

import type { ListingDetail } from '@/domain/types/listing';
import { getBookingQuote } from './bookings';

function listing(status: ListingDetail['status']): ListingDetail {
  return {
    id: 'lst-1',
    ownerId: 'own-1',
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
    title: 'CAT 320 Excavator',
    description: '',
    city: 'Cairo',
    latitude: null,
    longitude: null,
    photos: [],
    specs: {},
    price: { perDayMinor: 50_000 },
    blockedDates: [],
    vehicle: null,
    status,
    rejectionReason: null,
    createdAt: new Date('2025-01-01'),
    owner: {
      id: 'own-1',
      name: 'Owner One',
      isVerified: true,
      memberSince: new Date('2024-01-01'),
    },
  };
}

const REQUEST = { listingId: 'lst-1', startDate: '2026-01-01', endDate: '2026-01-03' };

beforeEach(() => vi.clearAllMocks());

describe('getBookingQuote', () => {
  it('rejects a missing listing as listing_unavailable', async () => {
    listings.getListingDetail.mockResolvedValue(null);
    await expect(getBookingQuote(REQUEST)).resolves.toEqual({
      status: 'rejected',
      reason: 'listing_unavailable',
    });
  });

  it('rejects a non-public listing as listing_unavailable', async () => {
    listings.getListingDetail.mockResolvedValue(listing('draft'));
    await expect(getBookingQuote(REQUEST)).resolves.toEqual({
      status: 'rejected',
      reason: 'listing_unavailable',
    });
  });

  it('answers unavailable — never a price — while the commission setting is missing', async () => {
    listings.getListingDetail.mockResolvedValue(listing('approved'));
    await expect(getBookingQuote(REQUEST)).resolves.toEqual({
      status: 'unavailable',
    });
  });
});
