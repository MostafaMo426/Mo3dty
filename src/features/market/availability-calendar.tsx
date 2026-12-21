// AvailabilityCalendar: month grid marking owner-blocked days. Month
// navigation is local state; blocked days come from the listing's
// BlockedDates via the domain availability rule — bookings join the same
// check when that phase lands. All labels arrive via props.
'use client';

import { useState } from 'react';
import type { BlockedDates } from '@/domain/types/listing';
import {
  blockedDaysInMonth,
  daysInMonth,
  monthStartWeekday,
} from '@/domain/rules/availability';
import { intlLocale } from '@/lib/locale-format';
import type { Locale } from '@/lib/i18n';
import { Button } from '@/components/button';
import styles from './market.module.css';

export interface AvailabilityCalendarLabels {
  title: string;
  prevMonth: string;
  nextMonth: string;
  /** Legend entries. */
  blocked: string;
  today: string;
  /** Seven weekday short names, Sunday-first. */
  weekdays: string[];
}

export interface AvailabilityCalendarProps {
  blockedDates: BlockedDates[];
  /** ISO day (Cairo) highlighted as today. */
  todayIso: string;
  /** Cairo year/month the calendar opens on. */
  initialYear: number;
  initialMonth: number;
  locale: Locale;
  labels: AvailabilityCalendarLabels;
}

export function AvailabilityCalendar({
  blockedDates,
  todayIso,
  initialYear,
  initialMonth,
  locale,
  labels,
}: AvailabilityCalendarProps) {
  const [cursor, setCursor] = useState({ year: initialYear, month: initialMonth });
  const shift = (delta: number) =>
    setCursor(({ year, month }) => {
      const next = month - 1 + delta;
      return { year: year + Math.floor(next / 12), month: ((next % 12) + 12) % 12 + 1 };
    });

  const { year, month } = cursor;
  const blocked = blockedDaysInMonth(year, month, blockedDates);
  const total = daysInMonth(year, month);
  const offset = monthStartWeekday(year, month);
  const monthTitle = new Intl.DateTimeFormat(intlLocale(locale), {
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Cairo',
  }).format(new Date(Date.UTC(year, month - 1, 15)));

  return (
    <div className={styles.calendar}>
      <div className={styles.calendarHead}>
        {labels.title ? (
          <h3 className={styles.calendarTitle}>{labels.title}</h3>
        ) : (
          <span />
        )}
        <div className={styles.calendarNav}>
          <Button variant="ghost" onClick={() => shift(-1)} aria-label={labels.prevMonth}>
            ‹
          </Button>
          <Button variant="ghost" onClick={() => shift(1)} aria-label={labels.nextMonth}>
            ›
          </Button>
        </div>
      </div>
      <p className={styles.calendarTitle}>{monthTitle}</p>
      <div className={styles.calendarGrid} role="grid" aria-label={monthTitle}>
        {labels.weekdays.map((name) => (
          <span key={name} className={styles.weekday} aria-hidden="true">
            {name}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`e${i}`} className={styles.dayEmpty} />
        ))}
        {Array.from({ length: total }, (_, i) => {
          const day = i + 1;
          const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isBlocked = blocked.has(iso);
          const isToday = iso === todayIso;
          return (
            <span
              key={iso}
              className={[styles.day, isBlocked ? styles.dayBlocked : '', isToday ? styles.dayToday : '']
                .filter(Boolean)
                .join(' ')}
            >
              {day}
            </span>
          );
        })}
      </div>
      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span className={styles.legendSwatch} /> {labels.blocked}
        </span>
        <span className={styles.legendItem}>{labels.today}</span>
      </div>
    </div>
  );
}
