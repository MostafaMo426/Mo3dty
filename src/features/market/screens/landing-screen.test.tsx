// @vitest-environment happy-dom
// LandingScreen: hero, owner strip and categories render from fixtures;
// the owner CTA is a disabled "coming soon" button — never a link into a
// route that does not exist yet.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { EquipmentType } from '@/domain/types/equipment-type';
import type { Listing } from '@/domain/types/listing';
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
    price: { perDayMinor: 50_000, perHourMinor: 8_000 },
    blockedDates: [],
    vehicle: null,
    status: 'approved',
    rejectionReason: null,
    createdAt: new Date('2025-01-01'),
  };
}

describe('LandingScreen (en)', () => {
  it('renders hero, owner strip, categories and featured grid', () => {
    render(
      <LandingScreen
        locale="en"
        featured={[listingFixture()]}
        types={[typeFixture()]}
      />,
    );
    expect(
      screen.getByRole('heading', { name: 'Heavy equipment for rent, made simple' }),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse equipment' })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: /Excavator/ }).length).toBeGreaterThan(0);
    expect(screen.getByText('CAT 320')).toBeTruthy();
  });

  it('owner CTAs are disabled coming-soon buttons, not links', () => {
    render(<LandingScreen locale="en" featured={[]} types={[]} />);
    const disabled = screen
      .getAllByRole('button')
      .filter((b) => (b as HTMLButtonElement).disabled);
    expect(disabled.length).toBeGreaterThanOrEqual(2);
    expect(disabled.some((b) => b.textContent?.includes('Coming soon'))).toBe(true);
    // No link may point at the not-yet-existing owner flow.
    for (const link of screen.getAllByRole('link')) {
      expect(link.getAttribute('href')).not.toContain('/listings/new');
    }
  });

  it('shows real empty states when there is no data', () => {
    render(<LandingScreen locale="en" featured={[]} types={[]} />);
    expect(screen.getByText('No categories yet')).toBeTruthy();
    expect(screen.getByText('No equipment yet')).toBeTruthy();
  });
});

describe('LandingScreen (ar)', () => {
  it('renders Arabic copy', () => {
    render(<LandingScreen locale="ar" featured={[]} types={[]} />);
    expect(
      screen.getByRole('heading', { name: 'معدات ثقيلة للإيجار، بكل سهولة' }),
    ).toBeTruthy();
    expect(screen.getByText('لا توجد معدات بعد')).toBeTruthy();
  });
});
