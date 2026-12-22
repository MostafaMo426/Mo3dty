// BlockedDatesEditor: lets the owner block rental date ranges on the
// listing. Two native date inputs (the browser's own calendar pickers)
// plus the list of ranges already blocked, each removable.
'use client';

import { useState } from 'react';
import type { BlockedDates } from '@/domain/types/listing';
import { Button } from '@/components/button';
import { Input } from '@/components/fields';
import styles from '../owner.module.css';

export interface BlockedDatesLabels {
  from: string;
  to: string;
  add: string;
  remove: string;
  empty: string;
  orderError: string;
}

export function BlockedDatesEditor({
  ranges,
  onChange,
  labels,
}: {
  ranges: BlockedDates[];
  onChange: (ranges: BlockedDates[]) => void;
  labels: BlockedDatesLabels;
}) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [orderError, setOrderError] = useState(false);

  function add() {
    if (!from || !to) return;
    if (to < from) {
      setOrderError(true);
      return;
    }
    setOrderError(false);
    onChange([...ranges, { startDate: from, endDate: to, reason: null }]);
    setFrom('');
    setTo('');
  }

  return (
    <div className={styles.section}>
      <div className={styles.dateRow}>
        <Input
          label={labels.from}
          type="date"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
        />
        <Input
          label={labels.to}
          type="date"
          value={to}
          min={from || undefined}
          onChange={(event) => setTo(event.target.value)}
        />
        <Button variant="secondary" onClick={add} disabled={!from || !to}>
          {labels.add}
        </Button>
      </div>
      {orderError ? (
        <p className={styles.notice} role="alert">
          {labels.orderError}
        </p>
      ) : null}
      {ranges.length === 0 ? (
        <p className={styles.recordMeta}>{labels.empty}</p>
      ) : (
        <ul className={styles.recordList}>
          {ranges.map((range, index) => (
            <li key={`${range.startDate}-${range.endDate}-${index}`} className={styles.recordRow}>
              <span className={styles.recordMeta}>
                {range.startDate} — {range.endDate}
              </span>
              <Button
                variant="ghost"
                onClick={() => onChange(ranges.filter((_, i) => i !== index))}
              >
                {labels.remove}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
