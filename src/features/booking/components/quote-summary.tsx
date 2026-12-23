// QuoteSummary: the server-computed money breakdown — rental price,
// commission with its percent, the owner's share and the client total.
// It only ever renders a BookingTotals that came back from the server;
// the component itself computes nothing.
import type { BookingTotals } from '@/domain/types/booking';
import type { Locale } from '@/lib/i18n';
import { formatPriceMinor } from '@/lib/locale-format';
import styles from '../booking.module.css';

export interface QuoteSummaryLabels {
  title: string;
  subtotal: string;
  commission: string;
  ownerShare: string;
  total: string;
}

export function QuoteSummary({
  locale,
  totals,
  unitCountText,
  labels,
}: {
  locale: Locale;
  totals: BookingTotals;
  /** Pre-formatted "3 days" / "٥ ساعات" — counting is display, not money. */
  unitCountText: string;
  labels: QuoteSummaryLabels;
}) {
  const rows: [string, number, boolean?][] = [
    [labels.subtotal, totals.subtotal.amountMinor],
    [
      `${labels.commission} (${totals.commissionPercent}%)`,
      totals.commission.amountMinor,
    ],
    [labels.ownerShare, totals.ownerShare.amountMinor],
    [labels.total, totals.total.amountMinor, true],
  ];
  return (
    <div className={styles.section}>
      {labels.title ? <h3 className={styles.sectionTitle}>{labels.title}</h3> : null}
      <p className={styles.recordMeta}>{unitCountText}</p>
      <table className={styles.moneyTable}>
        <tbody>
          {rows.map(([label, minor, strong]) => (
            <tr key={label} className={strong ? styles.totalRow : undefined}>
              <td>{label}</td>
              <td className={styles.moneyValue}>
                {strong ? (
                  <strong>{formatPriceMinor(locale, minor)}</strong>
                ) : (
                  formatPriceMinor(locale, minor)
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
