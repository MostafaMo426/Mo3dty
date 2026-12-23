// CancelBooking: the client's cancel flow on their booking detail. The
// cancellation terms and the money split are computed on the server and
// arrive as props; this component only shows them, takes an optional
// reason and calls the cancel action — which today answers 'unavailable'
// honestly instead of pretending the booking was cancelled.
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CancellationTerms, Money } from '@/domain/types/booking';
import { Button } from '@/components/button';
import { TextArea } from '@/components/fields';
import { requestBookingCancellation } from '../actions/booking-flow';
import { formatPriceMinor } from '@/lib/locale-format';
import type { Locale } from '@/lib/i18n';
import styles from '../booking.module.css';

export interface CancelBookingLabels {
  cancelCta: string;
  title: string;
  intro: string;
  refund: string;
  ownerShare: string;
  siteShare: string;
  termsUnavailable: string;
  reason: string;
  reasonPlaceholder: string;
  confirm: string;
  keep: string;
  cancelling: string;
  unavailable: string;
  done: string;
}

export function CancelBooking({
  locale,
  bookingId,
  terms,
  split,
  labels,
}: {
  locale: Locale;
  bookingId: string;
  /** Null until the site's cancellation settings exist. */
  terms: CancellationTerms | null;
  /** Server-computed split of the booking total under those terms. */
  split: { refund: Money; owner: Money; site: Money } | null;
  labels: CancelBookingLabels;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<'idle' | 'unavailable' | 'done'>('idle');

  async function confirm() {
    setBusy(true);
    const reply = await requestBookingCancellation(bookingId, reason);
    setBusy(false);
    if (reply.status === 'cancelled') {
      setState('done');
      router.refresh();
      return;
    }
    setState('unavailable');
  }

  if (state === 'done') {
    return (
      <p className={styles.notice} role="status">
        {labels.done}
      </p>
    );
  }

  if (!open) {
    return (
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {labels.cancelCta}
      </Button>
    );
  }

  return (
    <div className={styles.confirmBox}>
      <h3 className={styles.sectionTitle}>{labels.title}</h3>
      <p className={styles.recordMeta}>{labels.intro}</p>
      {terms && split ? (
        <ul className={styles.termsList}>
          <li className={styles.termsRow}>
            <span className={styles.recordMeta}>
              {labels.refund.replace('{percent}', String(terms.clientRefundPercent))}
            </span>
            <span className={styles.recordTitle}>
              {formatPriceMinor(locale, split.refund.amountMinor)}
            </span>
          </li>
          <li className={styles.termsRow}>
            <span className={styles.recordMeta}>
              {labels.ownerShare.replace('{percent}', String(terms.ownerPercent))}
            </span>
            <span className={styles.recordTitle}>
              {formatPriceMinor(locale, split.owner.amountMinor)}
            </span>
          </li>
          <li className={styles.termsRow}>
            <span className={styles.recordMeta}>
              {labels.siteShare.replace('{percent}', String(terms.sitePercent))}
            </span>
            <span className={styles.recordTitle}>
              {formatPriceMinor(locale, split.site.amountMinor)}
            </span>
          </li>
        </ul>
      ) : (
        <p className={styles.recordMeta}>{labels.termsUnavailable}</p>
      )}
      <TextArea
        label={labels.reason}
        placeholder={labels.reasonPlaceholder}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        rows={2}
      />
      {state === 'unavailable' ? (
        <p className={`${styles.notice} ${styles.noticeWarn}`} role="alert">
          {labels.unavailable}
        </p>
      ) : null}
      <div className={styles.actions}>
        <Button onClick={() => void confirm()} disabled={busy}>
          {busy ? labels.cancelling : labels.confirm}
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          {labels.keep}
        </Button>
      </div>
    </div>
  );
}
