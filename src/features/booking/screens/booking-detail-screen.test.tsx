// @vitest-environment happy-dom
// BookingDetailScreen renders the client's booking — machine, window,
// money breakdown, contract, payment — plus the cancel flow with the
// cancellation terms and split shown before the confirm, in both locales.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
import type { ClientBookingDetail } from '@/domain/types/booking';
import { egp } from '@/domain/rules/money';
import { BookingDetailScreen } from './booking-detail-screen';

const actions = vi.hoisted(() => ({
  requestBookingCancellation: vi.fn(),
}));
vi.mock('../actions/booking-flow', () => actions);

const TERMS = { clientRefundPercent: 90, ownerPercent: 5, sitePercent: 5 };

function detail(overrides: Partial<ClientBookingDetail['booking']> = {}): ClientBookingDetail {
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
      ...overrides,
    },
    listingTitle: 'CAT 320 Excavator',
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
  };
}

beforeEach(() => vi.clearAllMocks());

describe('BookingDetailScreen', () => {
  it('renders the booking and shows cancellation terms before confirm', () => {
    render(<BookingDetailScreen locale="en" detail={detail()} terms={TERMS} />);
    expect(screen.getAllByText('CAT 320 Excavator').length).toBeGreaterThan(0);
    expect(screen.getByText('Confirmed')).toBeTruthy();
    expect(screen.getByText('Money breakdown')).toBeTruthy();
    expect(screen.getByText('Site commission (10%)')).toBeTruthy();
    expect(screen.getByText('Signed')).toBeTruthy();
    expect(screen.getByText(/Paid/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));
    // Terms and the split are visible BEFORE the confirm button.
    expect(screen.getByText('Refund to you (90%)')).toBeTruthy();
    expect(screen.getByText('Owner compensation (5%)')).toBeTruthy();
    expect(screen.getByText('Site keeps (5%)')).toBeTruthy();
    // The refund amount appears in the breakdown's owner share AND the
    // cancellation split — the domain rule computed both.
    expect(screen.getAllByText(/EGP 900\.00/).length).toBeGreaterThanOrEqual(2);
    expect(
      screen.getByRole('button', { name: 'Confirm cancellation' }),
    ).toBeTruthy();
  });

  it('answers honestly when cancellation is not connected', async () => {
    actions.requestBookingCancellation.mockResolvedValue({ status: 'unavailable' });
    render(<BookingDetailScreen locale="en" detail={detail()} terms={TERMS} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm cancellation' }));
    await waitFor(() =>
      expect(screen.getByRole('alert').textContent).toContain(
        'not connected yet',
      ),
    );
  });

  it('shows the cancellation record instead of the cancel flow once cancelled', () => {
    const d = detail({
      status: 'cancelled',
      cancellation: {
        cancelledBy: 'client',
        cancelledAt: new Date('2025-02-25'),
        reason: 'changed plans',
        terms: TERMS,
        refundAmount: egp(90_000),
        ownerAmount: egp(5_000),
        siteAmount: egp(5_000),
      },
    });
    render(<BookingDetailScreen locale="en" detail={d} terms={TERMS} />);
    expect(screen.getByText('Cancellation')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).toBeNull();
  });

  it('shows terms-unavailable instead of crashing on mis-set terms', () => {
    const badTerms = { clientRefundPercent: 50, ownerPercent: 50, sitePercent: 50 };
    render(<BookingDetailScreen locale="en" detail={detail()} terms={badTerms} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));
    expect(
      screen.getByText('Cancellation terms are not available yet.'),
    ).toBeTruthy();
  });

  it('says terms are unavailable when settings do not exist yet', () => {
    render(<BookingDetailScreen locale="en" detail={detail()} terms={null} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel booking' }));
    expect(
      screen.getByText('Cancellation terms are not available yet.'),
    ).toBeTruthy();
  });

  it('renders the booking detail in Arabic', () => {
    render(<BookingDetailScreen locale="ar" detail={detail()} terms={TERMS} />);
    expect(screen.getByText('مؤكد')).toBeTruthy();
    expect(screen.getByText('تفصيل المبلغ')).toBeTruthy();
    expect(screen.getByText('موقَّع')).toBeTruthy();
    expect(screen.getByText(/مدفوع/)).toBeTruthy();
  });
});
