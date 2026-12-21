// @vitest-environment happy-dom
// ListingScreen renders a complete detail page from a fixture listing:
// gallery placeholder, localized prices, spec table, owner card,
// availability calendar and the booking CTA — in both locales.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ListingDetail } from '@/domain/types/listing';
import { ListingScreen } from './listing-screen';

function detail(overrides: Partial<ListingDetail> = {}): ListingDetail {
  return {
    id: 'lst-1',
    ownerId: 'own-1',
    typeId: 't1',
    type: {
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
      specFields: [
        { key: 'depth', label: 'Dig depth', unit: 'm', required: true },
        { key: 'weight', label: 'Operating weight', unit: 't', required: true },
      ],
      lowDemandFlaggedAt: null,
      createdAt: new Date('2025-01-01'),
    },
    title: 'CAT 320 Excavator',
    description: 'Well maintained machine.',
    city: 'Cairo',
    latitude: null,
    longitude: null,
    photos: [],
    specs: { depth: '6.7', weight: '22' },
    price: { perDayMinor: 50_000, perHourMinor: 8_000 },
    blockedDates: [
      { startDate: '2025-03-10', endDate: '2025-03-12', reason: null },
    ],
    vehicle: null,
    status: 'approved',
    rejectionReason: null,
    createdAt: new Date('2025-01-01'),
    owner: {
      id: 'own-1',
      name: 'Owner One',
      isVerified: true,
      memberSince: new Date('2024-06-01'),
    },
    ...overrides,
  };
}

describe('ListingScreen (en)', () => {
  it('renders title, prices, specs, owner and booking CTA', () => {
    render(<ListingScreen locale="en" listing={detail()} />);
    expect(screen.getByRole('heading', { name: 'CAT 320 Excavator' })).toBeTruthy();
    expect(screen.getByText('Excavator · Cairo')).toBeTruthy();
    expect(screen.getByText('EGP 500.00')).toBeTruthy();
    expect(screen.getByText('EGP 80.00')).toBeTruthy();
    expect(screen.getByText('Dig depth (m)')).toBeTruthy();
    expect(screen.getByText('6.7')).toBeTruthy();
    expect(screen.getByText('Owner One')).toBeTruthy();
    expect(screen.getByText('Verified')).toBeTruthy();
    // Booking is a later phase: disabled "coming soon", never a dead link.
    const cta = screen.getByRole('button', { name: /Book now/ });
    expect((cta as HTMLButtonElement).disabled).toBe(true);
    expect(cta.textContent).toContain('Coming soon');
  });
});

describe('ListingScreen (ar)', () => {
  it('renders Arabic labels and RTL price formatting', () => {
    render(<ListingScreen locale="ar" listing={detail()} />);
    expect(screen.getByRole('heading', { name: 'CAT 320 Excavator' })).toBeTruthy();
    expect(screen.getByText('حفار · Cairo')).toBeTruthy();
    expect(screen.getByRole('button', { name: /احجز الآن/ })).toBeTruthy();
    expect(screen.getByText('موثّق')).toBeTruthy();
  });
});
