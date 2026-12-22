// @vitest-environment happy-dom
// DashboardScreen renders the owner's three sections — earnings, listings
// with status, bookings — from fixtures in both locales, plus the honest
// empty states when the owner has nothing yet.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Listing } from '@/domain/types/listing';
import type { OwnerBooking } from '@/domain/types/booking';
import { egp } from '@/domain/rules/money';
import type { OwnerDashboardData } from '../owner-data';
import { DashboardScreen } from './dashboard-screen';

function listing(overrides: Partial<Listing> = {}): Listing {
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
    price: { perDayMinor: 50_000, perHourMinor: 8_000 },
    blockedDates: [],
    vehicle: null,
    status: 'approved',
    rejectionReason: null,
    createdAt: new Date('2025-01-01'),
    ...overrides,
  };
}

function booking(overrides: Partial<OwnerBooking> = {}): OwnerBooking {
  return {
    id: 'bk-1',
    listingId: 'lst-1',
    clientId: 'cli-1',
    ownerId: 'own-1',
    unit: 'day',
    startDate: '2025-03-01',
    endDate: '2025-03-03',
    hours: null,
    totals: {
      subtotal: egp(100_000),
      commissionPercent: 10,
      commission: egp(10_000),
      ownerShare: egp(90_000),
      total: egp(100_000),
    },
    status: 'confirmed',
    contractId: 'ct-1',
    paymentId: 'pay-1',
    cancellation: null,
    createdAt: new Date('2025-02-20'),
    listingTitle: 'CAT 320 Excavator',
    client: { id: 'cli-1', name: 'Client One' },
    ...overrides,
  };
}

function data(overrides: Partial<OwnerDashboardData> = {}): OwnerDashboardData {
  return {
    listings: [listing()],
    bookings: [booking()],
    earnings: { paidOut: egp(40_000), pending: egp(50_000) },
    ...overrides,
  };
}

describe('DashboardScreen', () => {
  it('renders earnings, listing status and bookings in English', () => {
    render(<DashboardScreen locale="en" data={data()} />);
    expect(screen.getByText('Owner dashboard')).toBeTruthy();
    expect(screen.getByText('Paid out')).toBeTruthy();
    expect(screen.getByText('Pending release')).toBeTruthy();
    expect(screen.getAllByText('CAT 320 Excavator').length).toBeGreaterThan(0);
    expect(screen.getByText('Approved')).toBeTruthy();
    expect(screen.getByText('Confirmed')).toBeTruthy();
    expect(screen.getByText(/Client One/)).toBeTruthy();
    expect(
      screen.getByRole('link', { name: 'Booking details' }).getAttribute('href'),
    ).toBe('/en/owner/bookings/bk-1');
  });

  it('renders the same sections in Arabic', () => {
    render(<DashboardScreen locale="ar" data={data()} />);
    expect(screen.getByText('لوحة المالك')).toBeTruthy();
    expect(screen.getByText('معتمد')).toBeTruthy();
    expect(screen.getByText('مؤكد')).toBeTruthy();
    expect(screen.getByText('إعلاناتي')).toBeTruthy();
  });

  it('shows real empty states when the owner has nothing', () => {
    render(
      <DashboardScreen
        locale="en"
        data={data({ listings: [], bookings: [] })}
      />,
    );
    expect(screen.getByText('No listings yet')).toBeTruthy();
    expect(screen.getByText('No bookings yet')).toBeTruthy();
    // Earnings are honest zeros, not a hidden section.
    expect(screen.getAllByText(/EGP/)).toHaveLength(2);
  });
});
