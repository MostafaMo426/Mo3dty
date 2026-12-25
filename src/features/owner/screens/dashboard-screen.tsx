// DashboardScreen: /owner — the owner's three honest sections: earnings
// so far, their listings with review status, and bookings on their
// machines. Every section has a real empty state; nothing is invented.
import Link from 'next/link';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { formatPriceMinor } from '@/lib/locale-format';
import { Card } from '@/components/card';
import { EmptyState } from '@/components/feedback';
import { HelpButton } from '@/components/help-button';
import { StatusBadge } from '@/components/status-badge';
import type { OwnerDashboardData } from '../owner-data';
import styles from '../owner.module.css';

export function DashboardScreen({
  locale,
  data,
}: {
  locale: Locale;
  data: OwnerDashboardData;
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const prefix = pathForLocale('', locale);
  const ownerBase = `${prefix}/owner`;

  const statusLabel = (status: string) =>
    t(`owner.status.${status}` as MessageKey);

  return (
    <div className={styles.page}>
      <div className={styles.sectionHead}>
        <h1 className={styles.sectionTitle}>{t('owner.dashboard.title')}</h1>
        <HelpButton tour="owner" label={t('help.owner')} />
      </div>

      <section className={styles.section} data-tour="earnings" aria-labelledby="owner-earnings">
        <h2 id="owner-earnings" className={styles.sectionTitle}>
          {t('owner.dashboard.earnings')}
        </h2>
        <div className={styles.earningsGrid}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>{t('owner.dashboard.paidOut')}</span>
            <span className={styles.statValue}>
              {formatPriceMinor(locale, data.earnings.paidOut.amountMinor)}
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>{t('owner.dashboard.pending')}</span>
            <span className={styles.statValue}>
              {formatPriceMinor(locale, data.earnings.pending.amountMinor)}
            </span>
          </div>
        </div>
      </section>

      <section className={styles.section} data-tour="listings" aria-labelledby="owner-listings">
        <div className={styles.sectionHead}>
          <h2 id="owner-listings" className={styles.sectionTitle}>
            {t('owner.dashboard.listings')}
          </h2>
          <Link className={`${styles.ctaLink} lift-hover`} href={`${ownerBase}/listings/new`}>
            {t('owner.dashboard.addListing')}
          </Link>
          <Link className={`${styles.tourLink} lift-hover`} href={`${ownerBase}?tour=owner`}>
            {t('tour.replayOwner')}
          </Link>
        </div>
        {data.listings.length === 0 ? (
          <EmptyState
            title={t('owner.dashboard.emptyListingsTitle')}
            description={t('owner.dashboard.emptyListingsDesc')}
          />
        ) : (
          <div className={styles.cardGrid}>
            {data.listings.map((listing) => (
              <Card key={listing.id} className={styles.listingCard}>
                <h3 className={styles.listingTitle}>{listing.title}</h3>
                <p className={styles.listingMeta}>
                  {locale === 'ar' ? listing.type.nameAr : listing.type.nameEn}
                  {' · '}
                  {listing.city}
                  {' · '}
                  {formatPriceMinor(locale, listing.price.perDayMinor)}
                  {t('owner.dashboard.perDay')}
                </p>
                <div className={styles.badgeRow}>
                  <StatusBadge
                    kind="listing"
                    status={listing.status}
                    label={statusLabel(listing.status)}
                  />
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="owner-bookings">
        <h2 id="owner-bookings" className={styles.sectionTitle}>
          {t('owner.dashboard.bookings')}
        </h2>
        {data.bookings.length === 0 ? (
          <EmptyState
            title={t('owner.dashboard.emptyBookingsTitle')}
            description={t('owner.dashboard.emptyBookingsDesc')}
          />
        ) : (
          <div className={styles.cardGrid}>
            {data.bookings.map((booking) => (
              <Card key={booking.id} className={styles.listingCard}>
                <h3 className={styles.listingTitle}>{booking.listingTitle}</h3>
                <p className={styles.listingMeta}>
                  {booking.startDate} — {booking.endDate}
                  {' · '}
                  {booking.client.name}
                </p>
                <p className={styles.listingMeta}>
                  {formatPriceMinor(locale, booking.totals.total.amountMinor)}
                </p>
                <div className={styles.badgeRow}>
                  <StatusBadge
                    kind="booking"
                    status={booking.status}
                    label={t(`owner.bookingStatus.${booking.status}` as MessageKey)}
                  />
                  <Link href={`${ownerBase}/bookings/${booking.id}`}>
                    {t('owner.dashboard.bookingDetail')}
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className={styles.section} data-tour="registry" aria-labelledby="owner-registry">
        <h2 id="owner-registry" className={styles.sectionTitle}>
          {t('owner.registry.title')}
        </h2>
        <p className={styles.listingMeta}>{t('owner.registry.subtitle')}</p>
        <div className={styles.badgeRow}>
          <Link className={`${styles.ctaLink} lift-hover`} href={`${ownerBase}/vehicles`}>
            {t('owner.registry.vehiclesLink')}
          </Link>
          <Link className={`${styles.ctaLink} lift-hover`} href={`${ownerBase}/drivers`}>
            {t('owner.registry.driversLink')}
          </Link>
        </div>
      </section>
    </div>
  );
}
