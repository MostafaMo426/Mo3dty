// Domain rule: money is always integer minor units (piasters) with EGP currency.
// The browser never does money math — these functions are the only calculator.
// Pure functions only: no React, Next.js, Prisma or network imports.

import type { Money } from '../types/booking';

/** Smallest EGP unit; 1 EGP = 100 piasters. */
export const EGP_MINOR_PER_MAJOR = 100;

/** Build a Money value; rejects negative or fractional amounts. */
export function egp(amountMinor: number): Money {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) {
    throw new Error(`Invalid money amount: ${amountMinor}`);
  }
  return { amountMinor, currency: 'EGP' };
}

export function addMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  return egp(a.amountMinor + b.amountMinor);
}

export function sumMoney(amounts: Money[]): Money {
  return amounts.reduce(addMoney, egp(0));
}

/** amount * percent / 100, rounded half-up to the nearest minor unit. */
export function percentOf(amount: Money, percent: number): Money {
  if (percent < 0 || percent > 100) {
    throw new Error(`Percent out of range: ${percent}`);
  }
  return egp(Math.round((amount.amountMinor * percent) / 100));
}

/** Subtract b from a; throws rather than going negative. */
export function subtractMoney(a: Money, b: Money): Money {
  assertSameCurrency(a, b);
  const result = a.amountMinor - b.amountMinor;
  if (result < 0) throw new Error('Money result would be negative');
  return egp(result);
}

function assertSameCurrency(a: Money, b: Money): void {
  if (a.currency !== b.currency) {
    throw new Error(`Currency mismatch: ${a.currency} vs ${b.currency}`);
  }
}
