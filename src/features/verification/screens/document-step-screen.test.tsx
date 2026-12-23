// @vitest-environment happy-dom
// DocumentStepScreen: with no verification on file it shows the honest
// empty state pointing at the signup choice; with a renter on file it
// renders one row per required document — file, number, expiry and the
// real state badge, including 'missing' for absent documents.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { RenterVerification } from '@/domain/types/verification';
import { DocumentStepScreen } from './document-step-screen';

const RENTER: RenterVerification = {
  renterKind: 'company',
  documents: [
    {
      id: 'd1',
      kind: 'commercial_register',
      number: 'CR-100',
      fileName: 'register.pdf',
      expiryDate: null,
      state: 'verified',
      rejectionReason: null,
      uploadedAt: new Date('2025-01-01T00:00:00Z'),
    },
  ],
};

describe('DocumentStepScreen', () => {
  it('shows the empty state and signup link when nothing is on file', () => {
    render(<DocumentStepScreen locale="en" data={{ renter: null }} />);
    expect(screen.getByText('No verification on file')).toBeTruthy();
    const cta = screen.getByRole('link', { name: 'Choose account type' });
    expect(cta.getAttribute('href')).toBe('/en/signup');
  });

  it('renders one row per required document with its state', () => {
    render(
      <DocumentStepScreen locale="en" data={{ renter: RENTER }} />,
    );
    // Company kind requires register + representative ID.
    expect(screen.getByText('Commercial register')).toBeTruthy();
    expect(screen.getByText("Representative's ID card")).toBeTruthy();
    // The uploaded register shows verified; the missing ID shows missing.
    expect(screen.getByText('Verified')).toBeTruthy();
    expect(screen.getByText('Missing')).toBeTruthy();
    expect(screen.getByText(/Still missing:/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Submit for review' })).toBeTruthy();
  });
});
