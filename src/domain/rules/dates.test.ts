// Tests for the dates rule: windows, durations and blocked-date conflicts.
import { describe, expect, it } from 'vitest';
import { findDateConflict, isIsoDate, isValidWindow, rentalDays, windowsOverlap } from './dates';

describe('dates', () => {
  it('accepts real ISO dates and rejects malformed ones', () => {
    expect(isIsoDate('2026-01-31')).toBe(true);
    expect(isIsoDate('2026-02-30')).toBe(false);
    expect(isIsoDate('31/01/2026')).toBe(false);
  });

  it('counts inclusive rental days', () => {
    expect(rentalDays('2026-01-01', '2026-01-01')).toBe(1);
    expect(rentalDays('2026-01-01', '2026-01-10')).toBe(10);
  });

  it('validates windows', () => {
    expect(isValidWindow('2026-01-10', '2026-01-05')).toBe(false);
    expect(isValidWindow('2026-01-05', '2026-01-10')).toBe(true);
  });

  it('detects overlaps including touching edges', () => {
    expect(windowsOverlap('2026-01-01', '2026-01-10', '2026-01-10', '2026-01-20')).toBe(true);
    expect(windowsOverlap('2026-01-01', '2026-01-09', '2026-01-10', '2026-01-20')).toBe(false);
  });

  it('finds the conflicting blocked range', () => {
    const blocked = [
      { startDate: '2026-02-01', endDate: '2026-02-05', reason: null },
      { startDate: '2026-03-01', endDate: '2026-03-02', reason: 'maintenance' },
    ];
    expect(findDateConflict('2026-01-01', '2026-01-31', blocked)).toBeNull();
    expect(findDateConflict('2026-02-04', '2026-02-10', blocked)?.reason).toBeNull();
    expect(findDateConflict('2026-03-02', '2026-03-09', blocked)?.reason).toBe('maintenance');
  });
});
