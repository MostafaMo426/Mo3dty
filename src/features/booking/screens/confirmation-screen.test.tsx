// @vitest-environment happy-dom
// ConfirmationScreen renders the post-booking receipt from a stored
// booking fixture in both locales.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ClientBookingDetail } from '@/domain/types/booking';
import { egp } from '@/domain/rules/money';
import { ConfirmationScreen } from './confirmation-screen';

function detail(): ClientBookingDetail {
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
    },
    listingTitle: 'CAT 320 Excavator',
    contract: null,
    payment: null,
  };
}

describe('ConfirmationScreen', () => {
  it('renders the receipt in English', () => {
    render(<ConfirmationScreen locale="en" detail={detail()} />);
    expect(screen.getByText('Booking confirmed')).toBeTruthy();
    expect(screen.getByText(/CAT 320 Excavator/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'View booking' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse equipment' })).toBeTruthy();
  });

  it('renders the receipt in Arabic', () => {
    render(<ConfirmationScreen locale="ar" detail={detail()} />);
    expect(screen.getByText('تم تأكيد الحجز')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'عرض الحجز' })).toBeTruthy();
  });
});
