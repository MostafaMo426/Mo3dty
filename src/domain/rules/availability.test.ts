// Tests for the availability calendar helpers.
import { describe, expect, it } from 'vitest';
import {
  blockedDaysInMonth,
  daysInMonth,
  isDayBlocked,
  monthStartWeekday,
} from './availability';

const blocked = [
  { startDate: '2025-03-10', endDate: '2025-03-12', reason: null },
  { startDate: '2025-03-28', endDate: '2025-04-02', reason: 'maintenance' },
];

describe('isDayBlocked', () => {
  it('marks days inside a blocked range', () => {
    expect(isDayBlocked('2025-03-10', blocked)).toBe(true);
    expect(isDayBlocked('2025-03-12', blocked)).toBe(true);
    expect(isDayBlocked('2025-03-09', blocked)).toBe(false);
    expect(isDayBlocked('2025-03-13', blocked)).toBe(false);
  });

  it('rejects malformed dates', () => {
    expect(isDayBlocked('not-a-date', blocked)).toBe(false);
  });
});

describe('blockedDaysInMonth', () => {
  it('collects blocked days inside the month only', () => {
    const days = blockedDaysInMonth(2025, 3, blocked);
    expect([...days].sort()).toEqual([
      '2025-03-10',
      '2025-03-11',
      '2025-03-12',
      '2025-03-28',
      '2025-03-29',
      '2025-03-30',
      '2025-03-31',
    ]);
  });

  it('returns an empty set for a free month', () => {
    expect(blockedDaysInMonth(2025, 1, blocked).size).toBe(0);
  });
});

describe('month helpers', () => {
  it('reports month length and first weekday', () => {
    expect(daysInMonth(2025, 2)).toBe(28);
    expect(daysInMonth(2024, 2)).toBe(29);
    // 2025-03-01 is a Saturday → Sunday-start index 6.
    expect(monthStartWeekday(2025, 3)).toBe(6);
  });
});
