// @vitest-environment happy-dom
// BrowseScreen: filter controls, results grid and the empty state with a
// filter reset — all strings localized, no invented records.
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import type { EquipmentType } from '@/domain/types/equipment-type';
import type { Listing } from '@/domain/types/listing';
import { BrowseScreen } from './browse-screen';

function listingFixture(id: string, title: string): Listing {
  return {
    id,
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
    title,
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
    createdAt: new Date('2025-01-01'),
  };
}

const typeFixture: EquipmentType = {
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
};

describe('BrowseScreen (en)', () => {
  it('renders controls and result cards', () => {
    render(
      <BrowseScreen
        locale="en"
        query={{ sort: 'newest' }}
        results={[listingFixture('l1', 'CAT 320'), listingFixture('l2', 'Komatsu PC200')]}
        types={[typeFixture]}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Browse equipment' })).toBeTruthy();
    expect(screen.getByRole('search')).toBeTruthy();
    expect(screen.getByText('CAT 320')).toBeTruthy();
    expect(screen.getByText('Komatsu PC200')).toBeTruthy();
    expect(screen.getByRole('link', { name: /CAT 320/ }).getAttribute('href')).toBe(
      '/en/listings/l1',
    );
  });

  it('shows the empty state with a reset when filters are active', () => {
    render(
      <BrowseScreen
        locale="en"
        query={{ typeSlug: 'crane', city: 'Giza', sort: 'newest' }}
        results={[]}
        types={[typeFixture]}
      />,
    );
    expect(screen.getByText('No results')).toBeTruthy();
    const reset = screen.getByRole('link', { name: 'Clear filters' });
    expect(reset.getAttribute('href')).toBe('/en/listings');
  });

  it('hides the reset link when nothing is filtered', () => {
    render(
      <BrowseScreen locale="en" query={{ sort: 'newest' }} results={[]} types={[]} />,
    );
    expect(screen.getByText('No results')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Clear filters' })).toBeNull();
  });
});

describe('BrowseScreen (ar)', () => {
  it('renders Arabic controls and empty state', () => {
    render(
      <BrowseScreen locale="ar" query={{ sort: 'newest' }} results={[]} types={[]} />,
    );
    expect(screen.getByRole('heading', { name: 'تصفح المعدات' })).toBeTruthy();
    expect(screen.getByText('لا توجد نتائج')).toBeTruthy();
  });
});
