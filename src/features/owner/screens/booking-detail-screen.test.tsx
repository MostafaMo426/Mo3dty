// @vitest-environment happy-dom
// BookingDetailScreen renders one owner booking — machine, window,
// client, money split, contract and payout legs — from a fixture in both
// locales. Every figure comes from the stored booking record.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { OwnerBookingDetail } from '@/domain/types/booking';
import { egp } from '@/domain/rules/money';
import { BookingDetailScreen } from './booking-detail-screen';

function detail(): OwnerBookingDetail {
  return {
    booking: {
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
    },
    contract: {
      id: 'ct-1',
      bookingId: 'bk-1',
      templateId: 'tpl-1',
      templateVersion: 1,
      renter: { userId: 'cli-1', legalName: 'Client One', documentNumbers: [] },
      owner: { userId: 'own-1', legalName: 'Owner One', documentNumbers: [] },
      startDate: '2025-03-01',
      endDate: '2025-03-03',
      total: egp(100_000),
      contentHash: 'abc',
      status: 'signed',
      signatureKind: 'typed',
      signatureData: null,
      signedAt: new Date('2025-02-21'),
      createdAt: new Date('2025-02-20'),
    },
    payment: {
      id: 'pay-1',
      bookingId: 'bk-1',
      payerId: 'cli-1',
      amount: egp(100_000),
      status: 'paid',
      paymobOrderId: null,
      paymobTransactionId: null,
      checkoutUrl: null,
      paidAt: new Date('2025-02-20'),
      createdAt: new Date('2025-02-20'),
    },
    payouts: [
      {
        id: 'po-1',
        bookingId: 'bk-1',
        ownerId: 'own-1',
        party: 'owner',
        half: 'first_half',
        amount: egp(45_000),
        status: 'paid',
        releasedAt: new Date('2025-02-21'),
        createdAt: new Date('2025-02-21'),
      },
      {
        id: 'po-2',
        bookingId: 'bk-1',
        ownerId: 'own-1',
        party: 'owner',
        half: 'second_half',
        amount: egp(45_000),
        status: 'scheduled',
        releasedAt: null,
        createdAt: new Date('2025-02-21'),
      },
    ],
  };
}

describe('BookingDetailScreen', () => {
  it('renders the money split, contract and payout legs in English', () => {
    render(<BookingDetailScreen locale="en" detail={detail()} />);
    expect(screen.getByText('Money split')).toBeTruthy();
    expect(screen.getByText('Rental price')).toBeTruthy();
    expect(screen.getByText('Site commission (10%)')).toBeTruthy();
    expect(screen.getByText('Your share')).toBeTruthy();
    expect(screen.getByText('Client total')).toBeTruthy();
    expect(screen.getByText('Signed')).toBeTruthy();
    expect(screen.getByText('Client One')).toBeTruthy();
    expect(screen.getByText('First half')).toBeTruthy();
    expect(screen.getByText('Second half')).toBeTruthy();
    expect(screen.getAllByText(/EGP 450\.00/)).toHaveLength(2);
  });

  it('renders the same booking in Arabic', () => {
    render(<BookingDetailScreen locale="ar" detail={detail()} />);
    expect(screen.getByText('تقسيم المبلغ')).toBeTruthy();
    expect(screen.getByText('حصتك')).toBeTruthy();
    expect(screen.getByText('موقَّع')).toBeTruthy();
    expect(screen.getByText('النصف الأول')).toBeTruthy();
    expect(screen.getByText('النصف الثاني')).toBeTruthy();
  });

  it('shows honest empty records when contract and payouts are absent', () => {
    const bare = detail();
    bare.contract = null;
    bare.payouts = [];
    render(<BookingDetailScreen locale="en" detail={bare} />);
    expect(screen.getByText('No contract record for this booking.')).toBeTruthy();
    expect(screen.getByText('No payouts recorded yet.')).toBeTruthy();
  });
});
