// @vitest-environment happy-dom
// BookFlowScreen: the acceptance rule in a real render — the wizard asks
// for dates, asks the server for the quote, and with no backend
// the quote answers 'unavailable' so the flow stops on an honest message
// and can never complete on a fake price. The ok-path is exercised with
// mocked action replies to prove the later steps render real server data.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));
import type { ListingDetail } from '@/domain/types/listing';
import { egp } from '@/domain/rules/money';
import { BookFlowScreen } from './book-flow-screen';

const actions = vi.hoisted(() => ({
  requestBookingQuote: vi.fn(),
  submitClientBooking: vi.fn(),
  requestBookingCancellation: vi.fn(),
  requestVerificationWall: vi.fn(),
}));
vi.mock('../actions/booking-flow', () => actions);

const LISTING: ListingDetail = {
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
  status: 'approved',
  rejectionReason: null,
  createdAt: new Date('2025-01-01'),
  owner: {
    id: 'own-1',
    name: 'Owner One',
    isVerified: true,
    memberSince: new Date('2024-01-01'),
  },
};

const QUOTE = {
  status: 'ok' as const,
  totals: {
    subtotal: egp(100_000),
    commissionPercent: 10,
    commission: egp(10_000),
    ownerShare: egp(90_000),
    total: egp(100_000),
  },
  days: 2,
};

function renderFlow() {
  return render(<BookFlowScreen locale="en" listing={LISTING} />);
}

function fillDates() {
  fireEvent.change(screen.getByLabelText('Start date'), {
    target: { value: '2025-03-01' },
  });
  fireEvent.change(screen.getByLabelText('End date'), {
    target: { value: '2025-03-03' },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  // Default: verification clears, so the payment step renders.
  actions.requestVerificationWall.mockResolvedValue(null);
});

describe('BookFlowScreen', () => {
  it('refuses to continue without dates', () => {
    renderFlow();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('alert').textContent).toContain(
      'Pick a start and an end date',
    );
    expect(actions.requestBookingQuote).not.toHaveBeenCalled();
  });

  it('stops on the honest not-connected message when the quote is unavailable', async () => {
    actions.requestBookingQuote.mockResolvedValue({ status: 'unavailable' });
    renderFlow();
    fillDates();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() =>
      expect(screen.getByRole('alert').textContent).toContain(
        'not connected to the backend',
      ),
    );
    // No fake total was ever shown and no later step was reachable.
    expect(screen.queryByText('Price breakdown')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Pay now' })).toBeNull();
  });

  it('shows the server quote, requires a signature, then stops honestly at payment', async () => {
    actions.requestBookingQuote.mockResolvedValue(QUOTE);
    actions.submitClientBooking.mockResolvedValue({ status: 'unavailable' });
    renderFlow();
    fillDates();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await screen.findByText('Price breakdown');
    // Server figures only: subtotal, commission, owner share, total.
    expect(screen.getAllByText('EGP 1,000.00').length).toBeGreaterThan(0);
    expect(screen.getByText('EGP 900.00')).toBeTruthy();
    expect(screen.getByText('Site commission (10%)')).toBeTruthy();
    expect(screen.getByText('2 days')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Continue to contract' }));
    // Contract step requires the typed signature.
    fireEvent.click(screen.getByRole('button', { name: 'Continue to payment' }));
    expect(
      screen.getByLabelText(/full legal name/i).getAttribute('aria-invalid'),
    ).not.toBeNull();

    fireEvent.change(screen.getByLabelText(/full legal name/i), {
      target: { value: 'Client One' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue to payment' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Pay now' }));
    await waitFor(() =>
      expect(screen.getByRole('alert').textContent).toContain(
        'not connected yet',
      ),
    );
    expect(actions.submitClientBooking).toHaveBeenCalledWith(
      expect.objectContaining({ listingId: 'lst-1', signatureName: 'Client One' }),
    );
  });

  it('shows the verification wall in front of payment, naming the document', async () => {
    actions.requestBookingQuote.mockResolvedValue(QUOTE);
    actions.requestVerificationWall.mockResolvedValue({
      kind: 'national_id',
      reason: 'rejected',
      detail: 'Photo is unreadable',
    });
    renderFlow();
    fillDates();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await screen.findByText('Price breakdown');
    fireEvent.click(screen.getByRole('button', { name: 'Continue to contract' }));
    fireEvent.change(screen.getByLabelText(/full legal name/i), {
      target: { value: 'Client One' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue to payment' }));

    // The wall names the exact document and the rejection reason, and
    // the payment step never renders.
    await screen.findByText('Verification required');
    expect(screen.getByText('National ID card')).toBeTruthy();
    expect(screen.getByText(/was rejected/)).toBeTruthy();
    expect(screen.getByText('Photo is unreadable')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Pay now' })).toBeNull();
    const cta = screen.getByRole('link', { name: 'Fix my documents' });
    expect(cta.getAttribute('href')).toBe('/en/verify');
    expect(actions.submitClientBooking).not.toHaveBeenCalled();
  });
});
