// ConfirmationScreen: /bookings/[id]/confirmation — the receipt the
// client lands on after a successful booking. It reads the stored
// booking; until the backend exists the route simply answers not-found,
// so this screen only ever renders real records.
import Link from 'next/link';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { formatPriceMinor } from '@/lib/locale-format';
import type { ClientBookingDetail } from '@/domain/types/booking';
import { EmptyState } from '@/components/feedback';
import styles from '../booking.module.css';

export function ConfirmationScreen({
  locale,
  detail,
}: {
  locale: Locale;
  detail: ClientBookingDetail;
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const prefix = pathForLocale('', locale);
  return (
    <div className={styles.page}>
      <EmptyState
        title={t('book.confirmTitle')}
        description={`${detail.listingTitle} — ${formatPriceMinor(locale, detail.booking.totals.total.amountMinor)}`}
        action={
          <span className={styles.badgeRow}>
            <Link className={`${styles.ctaLink} lift-hover`} href={`${prefix}/bookings/${detail.booking.id}`}>
              {t('book.confirmView')}
            </Link>
            <Link className={`${styles.ctaLink} lift-hover`} href={pathForLocale('/listings', locale)}>
              {t('book.confirmBrowse')}
            </Link>
          </span>
        }
      />
    </div>
  );
}
