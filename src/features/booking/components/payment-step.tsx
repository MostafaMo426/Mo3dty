// PaymentStep: the last stage — the total due and the pay action. The
// booking is created through the server action, which today answers
// 'unavailable' (no backend, no Paymob), so the honest not-connected
// message is what actually shows. No total is ever computed here.
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { BookingTotals } from '@/domain/types/booking';
import type { PriceUnit } from '@/domain/types/listing';
import { pathForLocale } from '@/lib/locale';
import type { Locale } from '@/lib/i18n';
import { Button } from '@/components/button';
import { submitClientBooking } from '../actions/booking-flow';
import { formatPriceMinor } from '@/lib/locale-format';
import { QuoteSummary } from './quote-summary';
import type { QuoteSummaryLabels } from './quote-summary';
import styles from '../booking.module.css';

export interface PaymentStepLabels extends QuoteSummaryLabels {
  paymentTitle: string;
  payCta: string;
  paying: string;
  unavailable: string;
  rejected: string;
  secureNote: string;
}

export function PaymentStep({
  locale,
  listingId,
  unit,
  startDate,
  endDate,
  hours,
  unitCountText,
  totals,
  signatureName,
  labels,
}: {
  locale: Locale;
  listingId: string;
  unit: PriceUnit;
  startDate: string;
  endDate: string;
  hours: number | null;
  unitCountText: string;
  totals: BookingTotals;
  signatureName: string;
  labels: PaymentStepLabels;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<'unavailable' | 'rejected' | null>(null);

  async function pay() {
    setBusy(true);
    setNotice(null);
    const result = await submitClientBooking({
      listingId,
      unit,
      startDate,
      endDate,
      hours: hours ?? undefined,
      signatureName,
    });
    setBusy(false);
    if (result.status === 'created') {
      router.push(pathForLocale(`/bookings/${result.bookingId}`, locale));
      return;
    }
    setNotice(result.status === 'rejected' ? 'rejected' : 'unavailable');
  }

  return (
    <div className={styles.section}>
      <QuoteSummary
        locale={locale}
        totals={totals}
        unitCountText={unitCountText}
        labels={labels}
      />
      <div className={styles.flowCard}>
        <h3 className={styles.sectionTitle}>{labels.paymentTitle}</h3>
        <p className={styles.recordMeta}>
          {labels.secureNote}:{' '}
          <strong>{formatPriceMinor(locale, totals.total.amountMinor)}</strong>
        </p>
        {notice ? (
          <p
            className={`${styles.notice} ${notice === 'rejected' ? styles.noticeError : styles.noticeWarn}`}
            role="alert"
          >
            {notice === 'rejected' ? labels.rejected : labels.unavailable}
          </p>
        ) : null}
        <div className={styles.actions}>
          <Button onClick={() => void pay()} disabled={busy}>
            {busy ? labels.paying : labels.payCta}
          </Button>
        </div>
      </div>
    </div>
  );
}
