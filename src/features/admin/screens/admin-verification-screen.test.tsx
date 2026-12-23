// @vitest-environment happy-dom
// AdminVerificationScreen: the review queue lists each submitted document
// with file, number, expiry, owner and asset plus its state; the empty
// state is real. The verify/reject decision lives in the detail sheet.
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { VerificationQueueItem } from '@/domain/types/verification';
import { AdminVerificationScreen } from './admin-verification-screen';

const ITEM: VerificationQueueItem = {
  document: {
    id: 'd1',
    kind: 'national_id',
    number: '123456789',
    fileName: 'id.pdf',
    expiryDate: '2030-01-01',
    state: 'pending',
    rejectionReason: null,
    uploadedAt: new Date('2025-03-01T00:00:00Z'),
  },
  ownerName: 'Client One',
  assetLabel: null,
};

describe('AdminVerificationScreen', () => {
  it('lists the queued document with its details and state', () => {
    render(<AdminVerificationScreen locale="en" rows={[ITEM]} />);
    expect(screen.getByText(/National ID card/)).toBeTruthy();
    expect(screen.getByText('123456789')).toBeTruthy();
    expect(screen.getByText('2030-01-01')).toBeTruthy();
    expect(screen.getByText('Client One')).toBeTruthy();
    expect(screen.getByText('Waiting for review')).toBeTruthy();
  });

  it('offers verify and reject decisions inside the detail sheet', () => {
    render(<AdminVerificationScreen locale="en" rows={[ITEM]} />);
    fireEvent.click(screen.getByRole('button', { name: /Details/ }));
    expect(screen.getByRole('button', { name: 'Verify' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reject' })).toBeTruthy();
    expect(screen.getByLabelText('Rejection reason')).toBeTruthy();
  });

  it('shows the honest empty state', () => {
    render(<AdminVerificationScreen locale="en" rows={[]} />);
    expect(screen.getByText('Nothing waiting for review')).toBeTruthy();
  });
});
