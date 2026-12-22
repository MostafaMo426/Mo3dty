// ContractStep: the contract stage of the booking flow — the parties,
// the rental window and the total copied onto the contract, plus the
// typed signature the client gives before payment. The signature is a
// name, not a price; every figure shown comes from the server quote.
'use client';

import type { BookingTotals } from '@/domain/types/booking';
import type { PriceUnit } from '@/domain/types/listing';
import { Input } from '@/components/fields';
import { formatPriceMinor } from '@/lib/locale-format';
import type { Locale } from '@/lib/i18n';
import { QuoteSummary } from './quote-summary';
import type { QuoteSummaryLabels } from './quote-summary';
import styles from '../booking.module.css';

export interface ContractStepLabels extends QuoteSummaryLabels {
  contractTitle: string;
  renter: string;
  owner: string;
  window: string;
  signature: string;
  signaturePlaceholder: string;
  signatureHint: string;
  signatureError: string;
}

export function ContractStep({
  locale,
  ownerName,
  startDate,
  endDate,
  unit,
  hours,
  unitCountText,
  totals,
  signatureName,
  signatureError,
  onSignatureChange,
  labels,
}: {
  locale: Locale;
  ownerName: string;
  startDate: string;
  endDate: string;
  unit: PriceUnit;
  hours: number | null;
  unitCountText: string;
  totals: BookingTotals;
  signatureName: string;
  signatureError?: string;
  onSignatureChange: (value: string) => void;
  labels: ContractStepLabels;
}) {
  const window =
    unit === 'hour'
      ? `${startDate} · ${hours ?? 0}`
      : `${startDate} — ${endDate}`;
  return (
    <div className={styles.section}>
      <QuoteSummary
        locale={locale}
        totals={totals}
        unitCountText={unitCountText}
        labels={labels}
      />
      <div className={styles.flowCard}>
        <h3 className={styles.sectionTitle}>{labels.contractTitle}</h3>
        <dl className={styles.termsList}>
          <div className={styles.termsRow}>
            <dt className={styles.recordMeta}>{labels.renter}</dt>
            <dd className={styles.recordTitle}>{signatureName || '—'}</dd>
          </div>
          <div className={styles.termsRow}>
            <dt className={styles.recordMeta}>{labels.owner}</dt>
            <dd className={styles.recordTitle}>{ownerName}</dd>
          </div>
          <div className={styles.termsRow}>
            <dt className={styles.recordMeta}>{labels.window}</dt>
            <dd className={styles.recordTitle}>{window}</dd>
          </div>
          <div className={styles.termsRow}>
            <dt className={styles.recordMeta}>{labels.total}</dt>
            <dd className={styles.recordTitle}>
              {formatPriceMinor(locale, totals.total.amountMinor)}
            </dd>
          </div>
        </dl>
        <Input
          label={labels.signature}
          placeholder={labels.signaturePlaceholder}
          hint={labels.signatureHint}
          error={signatureError}
          value={signatureName}
          onChange={(event) => onSignatureChange(event.target.value)}
        />
      </div>
    </div>
  );
}
