// Tests for the commission rule: server-side split of total, commission, owner share.
import { describe, expect, it } from 'vitest';
import { computeBookingTotals, splitOwnerShare } from './commission';

describe('computeBookingTotals', () => {
  it('takes the configured percent of the booking total', () => {
    const totals = computeBookingTotals({ subtotalMinor: 100000, commissionPercent: 10 });
    expect(totals.total.amountMinor).toBe(100000);
    expect(totals.commission.amountMinor).toBe(10000);
    expect(totals.ownerShare.amountMinor).toBe(90000);
    expect(totals.commissionPercent).toBe(10);
  });

  it('copies whatever percent the admin setting holds', () => {
    const totals = computeBookingTotals({ subtotalMinor: 50000, commissionPercent: 15 });
    expect(totals.commission.amountMinor).toBe(7500);
    expect(totals.ownerShare.amountMinor).toBe(42500);
  });
});

describe('splitOwnerShare', () => {
  it('splits into two halves that sum to the share', () => {
    const { firstHalf, secondHalf } = splitOwnerShare({ amountMinor: 90001, currency: 'EGP' });
    expect(firstHalf.amountMinor + secondHalf.amountMinor).toBe(90001);
    expect(firstHalf.amountMinor).toBe(45001);
  });
});
