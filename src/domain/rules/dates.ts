// Domain rule: rental dates — windows, durations and conflicts with blocked dates.
// Dates are ISO strings (YYYY-MM-DD) so they compare lexicographically.
// Pure functions only: no React, Next.js, Prisma or network imports.

import type { BlockedDates } from '../types/listing';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** True when the string is a well-formed ISO calendar date. */
export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Whole days in an inclusive [start, end] window; negative when inverted. */
export function rentalDays(startDate: string, endDate: string): number {
  assertIso(startDate);
  assertIso(endDate);
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000) + 1;
}

/** True when the window is valid: real dates, start on or before end. */
export function isValidWindow(startDate: string, endDate: string): boolean {
  return isIsoDate(startDate) && isIsoDate(endDate) && startDate <= endDate;
}

/** True when two inclusive date windows overlap. */
export function windowsOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

/** First blocked range conflicting with the window, or null when free. */
export function findDateConflict(
  startDate: string,
  endDate: string,
  blockedDates: BlockedDates[],
): BlockedDates | null {
  return (
    blockedDates.find((blocked) =>
      windowsOverlap(startDate, endDate, blocked.startDate, blocked.endDate),
    ) ?? null
  );
}

function assertIso(value: string): void {
  if (!isIsoDate(value)) throw new Error(`Invalid ISO date: ${value}`);
}
