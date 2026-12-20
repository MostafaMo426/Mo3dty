// Tests for the money rule: integer minor units, EGP only, no negatives.
import { describe, expect, it } from 'vitest';
import { addMoney, egp, percentOf, subtractMoney, sumMoney } from './money';

describe('money', () => {
  it('builds EGP money from minor units', () => {
    expect(egp(15050)).toEqual({ amountMinor: 15050, currency: 'EGP' });
  });

  it('rejects negative and fractional amounts', () => {
    expect(() => egp(-1)).toThrow();
    expect(() => egp(10.5)).toThrow();
  });

  it('adds and sums money', () => {
    expect(addMoney(egp(100), egp(250)).amountMinor).toBe(350);
    expect(sumMoney([egp(100), egp(200), egp(300)]).amountMinor).toBe(600);
  });

  it('computes a percent rounded to minor units', () => {
    // 10% of 999 piasters = 99.9 → 100
    expect(percentOf(egp(999), 10).amountMinor).toBe(100);
    expect(percentOf(egp(10000), 10).amountMinor).toBe(1000);
  });

  it('refuses percents outside 0–100 and negative subtraction', () => {
    expect(() => percentOf(egp(100), 101)).toThrow();
    expect(() => subtractMoney(egp(100), egp(200))).toThrow();
  });
});
