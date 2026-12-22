// BookingDetailScreen: /owner/bookings/[id] — one booking from the
// owner's side: the machine, the rental window, the client, the frozen
// money split, the contract record and the payout legs. All figures come
// from the booking record the server stored; the screen computes nothing.
import Link from 'next/link';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { formatDateTime, formatPriceMinor } from '@/lib/locale-format';
import { Card } from '@/components/card';
import { StatusBadge } from '../components/status-badge';
import type { OwnerBookingDetail } from '@/domain/types/booking';
import styles from '../owner.module.css';

export function BookingDetailScreen({
  locale,
  detail,
}: {
  locale: Locale;
  detail: OwnerBookingDetail;
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const { booking, contract, payment, payouts } = detail;
  const totals = booking.totals;

  const moneyRow = (label: string, amountMinor: number, strong = false) => (
    <tr>
      <td>{label}</td>
      <td className={styles.moneyValue}>
        {strong ? <strong>{formatPriceMinor(locale, amountMinor)}</strong> : formatPriceMinor(locale, amountMinor)}
      </td>
    </tr>
  );

  return (
    <div className={styles.page}>
      <div className={styles.sectionHead}>
        <h1 className={styles.sectionTitle}>{booking.listingTitle}</h1>
        <StatusBadge
          kind="booking"
          status={booking.status}
          label={t(`owner.bookingStatus.${booking.status}` as MessageKey)}
        />
      </div>

      <div className={styles.detailGrid}>
        <Card heading={t('owner.booking.machine')}>
          <p className={styles.recordMeta}>
            <Link href={pathForLocale(`/listings/${booking.listingId}`, locale)}>
              {booking.listingTitle}
            </Link>
          </p>
          <p className={styles.recordMeta}>
            {booking.unit === 'hour'
              ? `${booking.startDate} · ${t('owner.booking.hours').replace('{hours}', String(booking.hours ?? 0))}`
              : `${booking.startDate} — ${booking.endDate}`}
          </p>
        </Card>

        <Card heading={t('owner.booking.client')}>
          <p className={styles.listingTitle}>{booking.client.name}</p>
        </Card>

        <Card heading={t('owner.booking.money')}>
          <table className={styles.moneyTable}>
            <tbody>
              {moneyRow(t('owner.booking.subtotal'), totals.subtotal.amountMinor)}
              {moneyRow(
                t('owner.booking.commission').replace('{percent}', String(totals.commissionPercent)),
                totals.commission.amountMinor,
              )}
              {moneyRow(t('owner.booking.ownerShare'), totals.ownerShare.amountMinor)}
              {moneyRow(t('owner.booking.clientTotal'), totals.total.amountMinor, true)}
            </tbody>
          </table>
          {payment ? (
            <p className={styles.recordMeta}>
              {t('owner.booking.paymentStatus')}:{' '}
              {t(`owner.paymentStatus.${payment.status}` as MessageKey)}
              {payment.paidAt ? ` · ${formatDateTime(locale, payment.paidAt)}` : ''}
            </p>
          ) : null}
        </Card>

        <Card heading={t('owner.booking.contract')}>
          {contract ? (
            <>
              <div className={styles.badgeRow}>
                <StatusBadge
                  kind="contract"
                  status={contract.status}
                  label={t(`owner.contractStatus.${contract.status}` as MessageKey)}
                />
              </div>
              <p className={styles.recordMeta}>
                {t('owner.booking.renter')}: {contract.renter.legalName}
              </p>
              <p className={styles.recordMeta}>
                {t('owner.booking.contractOwner')}: {contract.owner.legalName}
              </p>
              {contract.signedAt ? (
                <p className={styles.recordMeta}>
                  {t('owner.booking.signedAt')}: {formatDateTime(locale, contract.signedAt)}
                </p>
              ) : null}
            </>
          ) : (
            <p className={styles.recordMeta}>{t('owner.booking.noContract')}</p>
          )}
        </Card>
      </div>

      <section className={styles.section} aria-labelledby="owner-payouts">
        <h2 id="owner-payouts" className={styles.sectionTitle}>
          {t('owner.booking.payouts')}
        </h2>
        {payouts.length === 0 ? (
          <p className={styles.recordMeta}>{t('owner.booking.noPayouts')}</p>
        ) : (
          <ul className={styles.recordList}>
            {payouts.map((payout) => (
              <li key={payout.id} className={styles.recordRow}>
                <div className={styles.recordMain}>
                  <p className={styles.recordTitle}>
                    {payout.half === 'first_half'
                      ? t('owner.payout.firstHalf')
                      : t('owner.payout.secondHalf')}
                  </p>
                  <p className={styles.recordMeta}>
                    {formatPriceMinor(locale, payout.amount.amountMinor)}
                    {payout.releasedAt
                      ? ` · ${t('owner.payout.releasedAt')}: ${formatDateTime(locale, payout.releasedAt)}`
                      : ''}
                  </p>
                </div>
                <StatusBadge
                  kind="payout"
                  status={payout.status}
                  label={t(`owner.payoutStatus.${payout.status}` as MessageKey)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
