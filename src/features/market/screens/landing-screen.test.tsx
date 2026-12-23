// @vitest-environment happy-dom
// LandingScreen: hero explainer, owner strip and categories render from
// fixtures; the owner CTAs are real links into the owner screens, and
// the owner strip shows its honest empty line or the approved owners.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { EquipmentType } from '@/domain/types/equipment-type';
import type { Listing } from '@/domain/types/listing';
import type { ApprovedOwner } from '@/domain/types/user';
import { LandingScreen } from './landing-screen';

function typeFixture(): EquipmentType {
  return {
    id: 't1',
    slug: 'excavator',
    nameAr: 'حفار',
    nameEn: 'Excavator',
    descriptionAr: 'حفار حفري',
    descriptionEn: 'Digging excavator',
    photoUrl: null,
    proposedBy: 'admin',
    status: 'approved',
    rejectionReason: null,
    specFields: [],
    lowDemandFlaggedAt: null,
    createdAt: new Date('2025-01-01'),
  };
}

function listingFixture(): Listing {
  return {
    id: 'lst-1',
    ownerId: 'o1',
    typeId: 't1',
    type: typeFixture(),
    title: 'CAT 320',
    description: '',
    city: 'Cairo',
    latitude: null,
    longitude: null,
    photos: [],
    specs: {},
    price: { perDayMinor: 50_000 },
    blockedDates: [],
    vehicle: null,
    status: 'approved',
    rejectionReason: null,
    createdAt: new Date('2025-01-01'),
  };
}

function ownerFixture(): ApprovedOwner {
  return {
    id: 'own-1',
    name: 'Owner One',
    isVerified: true,
    memberSince: new Date('2024-06-01'),
  };
}

describe('LandingScreen (en)', () => {
  it('renders hero, owner strip, categories and featured grid', () => {
    render(
      <LandingScreen
        locale="en"
        featured={[listingFixture()]}
        types={[typeFixture()]}
        owners={[]}
      />,
    );
    expect(
      screen.getByRole('heading', { name: 'Heavy equipment for rent, made simple' }),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse equipment' })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: /Excavator/ }).length).toBeGreaterThan(0);
    expect(screen.getByText('CAT 320')).toBeTruthy();
  });

  it('owner CTAs are real links into the owner screens', () => {
    render(<LandingScreen locale="en" featured={[]} types={[]} owners={[]} />);
    const hrefs = screen
      .getAllByRole('link')
      .map((l) => l.getAttribute('href'));
    expect(hrefs).toContain('/en/owner/listings/new');
    expect(hrefs).toContain('/en/owner');
  });

  it('owner strip shows the honest empty line with no owners', () => {
    render(<LandingScreen locale="en" featured={[]} types={[]} owners={[]} />);
    expect(screen.getByText('No owners have joined yet — be one of the first.')).toBeTruthy();
  });

  it('owner strip lists real approved owners with their verified badge', () => {
    render(
      <LandingScreen
        locale="en"
        featured={[]}
        types={[]}
        owners={[ownerFixture()]}
      />,
    );
    expect(screen.getByText('Owner One')).toBeTruthy();
    expect(screen.getByText('Verified')).toBeTruthy();
    expect(
      screen.queryByText('No owners have joined yet — be one of the first.'),
    ).toBeNull();
  });

  it('shows real empty states when there is no data', () => {
    render(<LandingScreen locale="en" featured={[]} types={[]} owners={[]} />);
    expect(screen.getByText('No categories yet')).toBeTruthy();
    expect(screen.getByText('No equipment yet')).toBeTruthy();
  });
});

describe('LandingScreen (ar)', () => {
  it('renders Arabic copy', () => {
    render(<LandingScreen locale="ar" featured={[]} types={[]} owners={[]} />);
    expect(
      screen.getByRole('heading', { name: 'معدات ثقيلة للإيجار، بكل سهولة' }),
    ).toBeTruthy();
    expect(screen.getByText('لا توجد معدات بعد')).toBeTruthy();
  });
});
