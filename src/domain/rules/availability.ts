// Domain rule: availability for the listing calendar.
// A day is unavailable when it falls inside a blocked range; bookings
// will feed the same check once the booking phase lands. Pure functions.
import type { BlockedDates } from '../types/listing';
import { isIsoDate, windowsOverlap } from './dates';

/** True when the ISO day sits inside any blocked range (inclusive). */
export function isDayBlocked(
  isoDate: string,
  blockedDates: BlockedDates[],
): boolean {
  if (!isIsoDate(isoDate)) return false;
  return blockedDates.some((blocked) =>
    windowsOverlap(isoDate, isoDate, blocked.startDate, blocked.endDate),
  );
}

/** Every blocked ISO day inside a month, for calendar rendering. */
export function blockedDaysInMonth(
  year: number,
  month: number, // 1-12
  blockedDates: BlockedDates[],
): Set<string> {
  const days = new Set<string>();
  const first = new Date(Date.UTC(year, month - 1, 1));
  const last = new Date(Date.UTC(year, month, 0));
  for (
    let time = first.getTime();
    time <= last.getTime();
    time += 86_400_000
  ) {
    const iso = new Date(time).toISOString().slice(0, 10);
    if (isDayBlocked(iso, blockedDates)) days.add(iso);
  }
  return days;
}

/** Weekday index (0=Sunday) of the month's first day, for grid offset. */
export function monthStartWeekday(year: number, month: number): number {
  return new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
}

/** Number of days in the month. */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
