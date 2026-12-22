// BookingDetailScreen: /bookings/[id] — the client's own booking:
// machine, rental window, the server-stored money breakdown, contract,
// payment status and the cancel flow with its terms shown up front.
// Every figure comes from the stored booking record; the screen computes
// nothing except the cancellation split, which the domain rule owns.
import Link from 'next/link';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { formatDateTime, formatPriceMinor } from '@/lib/locale-format';
import type {
  CancellationTerms,
  ClientBookingDetail,
} from '@/domain/types/booking';
import { computeCancellationSplit } from '@/domain/rules/cancellation';
import { rentalDays } from '@/domain/rules/dates';
import { Card } from '@/components/card';
import { StatusBadge } from '@/components/status-badge';
import { CancelBooking, type CancelBookingLabels } from '../components/cancel-booking';
import { QuoteSummary } from '../components/quote-summary';
import styles from '../booking.module.css';

const CANCELLABLE = new Set(['confirmed', 'in_progress']);

export function BookingDetailScreen({
  locale,
  detail,
  terms,
}: {
  locale: Locale;
  detail: ClientBookingDetail;
  terms: CancellationTerms | null;
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const { booking, contract, payment } = detail;
  const unitCount =
    booking.unit === 'hour' ? (booking.hours ?? 0) : rentalDays(booking.startDate, booking.endDate);
  const unitCountText = (booking.unit === 'hour' ? t('book.hoursUnit') : t('book.daysUnit')).replace(
    '{count}',
    String(unitCount),
  );
  const canCancel = CANCELLABLE.has(booking.status) && !booking.cancellation;
  // A mis-set cancellation setting must never take the page down: the
  // domain rule still throws for the write path, here it degrades to the
  // terms-unavailable notice.
  let split: ReturnType<typeof computeCancellationSplit> | null = null;
  if (canCancel && terms) {
    try {
      split = computeCancellationSplit(booking.totals.total, terms);
    } catch {
      split = null;
    }
  }

  const cancelLabels: CancelBookingLabels = {
    cancelCta: t('book.cancelCta'),
    title: t('book.cancelTitle'),
    intro: t('book.cancelIntro'),
    refund: t('book.cancelRefund'),
    ownerShare: t('book.cancelOwnerShare'),
    siteShare: t('book.cancelSiteShare'),
    termsUnavailable: t('book.cancelTermsUnavailable'),
    reason: t('book.cancelReason'),
    reasonPlaceholder: t('book.cancelReasonPlaceholder'),
    confirm: t('book.cancelConfirm'),
    keep: t('book.cancelKeep'),
    cancelling: t('book.cancelling'),
    unavailable: t('book.cancelUnavailable'),
    done: t('book.cancelDone'),
  };

  return (
    <div className={styles.page}>
      <div className={styles.sectionHead}>
        <h1 className={styles.sectionTitle}>{detail.listingTitle}</h1>
        <StatusBadge
          kind="booking"
          status={booking.status}
          label={t(`book.status.${booking.status}` as MessageKey)}
        />
      </div>

      <div className={styles.detailGrid}>
        <Card heading={t('book.detailMachine')}>
          <p className={styles.recordMeta}>
            <Link href={pathForLocale(`/listings/${booking.listingId}`, locale)}>
              {detail.listingTitle}
            </Link>
          </p>
          <p className={styles.recordMeta}>
            {booking.unit === 'hour'
              ? `${booking.startDate} · ${t('book.hoursCount').replace('{hours}', String(booking.hours ?? 0))}`
              : `${booking.startDate} — ${booking.endDate}`}
          </p>
        </Card>

        <Card heading={t('book.detailMoney')}>
          <QuoteSummary
            locale={locale}
            totals={booking.totals}
            unitCountText={unitCountText}
            labels={{
              title: '',
              subtotal: t('book.subtotal'),
              commission: t('book.commission'),
              ownerShare: t('book.ownerShare'),
              total: t('book.total'),
            }}
          />
        </Card>

        <Card heading={t('book.detailContract')}>
          {contract ? (
            <>
              <div className={styles.badgeRow}>
                <StatusBadge
                  kind="contract"
                  status={contract.status}
                  label={t(`book.contractStatus.${contract.status}` as MessageKey)}
                />
              </div>
              <p className={styles.recordMeta}>
                {t('book.renter')}: {contract.renter.legalName}
              </p>
              <p className={styles.recordMeta}>
                {t('book.owner')}: {contract.owner.legalName}
              </p>
              {contract.signedAt ? (
                <p className={styles.recordMeta}>
                  {t('book.signedAt')}: {formatDateTime(locale, contract.signedAt)}
                </p>
              ) : null}
            </>
          ) : (
            <p className={styles.recordMeta}>{t('book.noContract')}</p>
          )}
        </Card>

        <Card heading={t('book.detailPayment')}>
          {payment ? (
            <p className={styles.recordMeta}>
              {t(`book.paymentStatus.${payment.status}` as MessageKey)}
              {payment.paidAt ? ` · ${formatDateTime(locale, payment.paidAt)}` : ''}
            </p>
          ) : (
            <p className={styles.recordMeta}>{t('book.noPayment')}</p>
          )}
        </Card>
      </div>

      {booking.cancellation ? (
        <Card heading={t('book.cancelRecord')}>
          <p className={styles.recordMeta}>
            {t('book.cancelledAt')}: {formatDateTime(locale, booking.cancellation.cancelledAt)}
          </p>
          <p className={styles.recordMeta}>
            {t('book.cancelRefundAmount')}:{' '}
            {formatPriceMinor(locale, booking.cancellation.refundAmount.amountMinor)}
          </p>
        </Card>
      ) : canCancel ? (
        <section className={styles.section} aria-labelledby="booking-cancel">
          <h2 id="booking-cancel" className={styles.sectionTitle}>
            {t('book.cancelSection')}
          </h2>
          <CancelBooking
            locale={locale}
            bookingId={booking.id}
            terms={terms}
            split={
              split
                ? {
                    refund: split.refundAmount,
                    owner: split.ownerAmount,
                    site: split.siteAmount,
                  }
                : null
            }
            labels={cancelLabels}
          />
        </section>
      ) : null}
    </div>
  );
}
