// Tests for the cancellation rule: refund/owner/site split sums to the total.
import { describe, expect, it } from 'vitest';
import type { CancellationTerms } from '../types/booking';
import { computeCancellationSplit } from './cancellation';
import { egp } from './money';

const TERMS: CancellationTerms = {
  clientRefundPercent: 90,
  ownerPercent: 5,
  sitePercent: 5,
};

describe('computeCancellationSplit', () => {
  it('refunds 90% to the client, 5% owner, 5% site', () => {
    const split = computeCancellationSplit(egp(100000), TERMS);
    expect(split.refundAmount.amountMinor).toBe(90000);
    expect(split.ownerAmount.amountMinor).toBe(5000);
    expect(split.siteAmount.amountMinor).toBe(5000);
  });

  it('always sums back to the total, even with rounding', () => {
    const split = computeCancellationSplit(egp(99999), TERMS);
    const sum =
      split.refundAmount.amountMinor +
      split.ownerAmount.amountMinor +
      split.siteAmount.amountMinor;
    expect(sum).toBe(99999);
  });

  it('throws when rounding would push the split past the total', () => {
    const bad: CancellationTerms = { clientRefundPercent: 50, ownerPercent: 50, sitePercent: 0 };
    expect(() => computeCancellationSplit(egp(1), bad)).toThrow();
  });

  it('throws when the three percents do not sum to 100', () => {
    const bad: CancellationTerms = { clientRefundPercent: 90, ownerPercent: 5, sitePercent: 4 };
    expect(() => computeCancellationSplit(egp(1000), bad)).toThrow(/sum to 100/);
  });
});
