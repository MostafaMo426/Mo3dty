// ListingScreen: /listings/[id] — photo gallery, day/hour pricing, spec
// table, owner card, availability calendar and the booking CTA. Server
// component; the gallery and calendar are client islands. Reached only
// for approved listings — anything else is a real not-found.
import Link from 'next/link';
import type { ListingDetail } from '@/domain/types/listing';
import { translate } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import {
  APP_TIME_ZONE,
  cairoToday,
  formatPriceMinor,
  intlLocale,
} from '@/lib/locale-format';
import { Badge } from '@/components/badge';
import { Card } from '@/components/card';
import { Table } from '@/components/table';
import { ListingGallery } from '../listing-gallery';
import { AvailabilityCalendar } from '../availability-calendar';
import styles from '../market.module.css';

export interface ListingScreenProps {
  locale: Locale;
  listing: ListingDetail;
}

export function ListingScreen({ locale, listing }: ListingScreenProps) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const typeName = locale === 'ar' ? listing.type.nameAr : listing.type.nameEn;
  const today = cairoToday();
  const memberYear = new Intl.DateTimeFormat(intlLocale(locale), {
    year: 'numeric',
    timeZone: APP_TIME_ZONE,
  }).format(listing.owner.memberSince);

  // Sunday-first short weekday names for the calendar header.
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(intlLocale(locale), {
      weekday: 'short',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2025, 0, 5 + i))),
  );

  const specRows = listing.type.specFields.map((field) => [
    field.unit ? `${field.label} (${field.unit})` : field.label,
    listing.specs[field.key] ?? '—',
  ]);

  return (
    <>
      <p className={styles.cardMeta}>
        {typeName} · {listing.city}
      </p>
      <h1 className={styles.heroTitle}>{listing.title}</h1>

      <div className={styles.detailGrid}>
        <div className={styles.mainCol}>
          <ListingGallery
            photos={listing.photos}
            labels={{
              empty: t('listing.noPhoto'),
              photo: t('listing.photo'),
            }}
          />

          <Card heading={t('listing.description')}>
            <p>{listing.description}</p>
          </Card>

          {specRows.length > 0 ? (
            <Card heading={t('listing.specs')}>
              <Table
                columns={[
                  { key: 'spec', label: t('listing.specName') },
                  { key: 'value', label: t('listing.specValue') },
                ]}
                rows={specRows}
                emptyLabel={t('listing.specsEmpty')}
              />
            </Card>
          ) : null}
        </div>

        <div className={styles.sideCol}>
          <Card heading={t('listing.priceTitle')}>
            <div className={styles.priceRows}>
              <div className={styles.priceRow}>
                <span className={styles.priceLabel}>{t('listing.perDay')}</span>
                <span className={styles.priceValue}>
                  {formatPriceMinor(locale, listing.price.perDayMinor)}
                </span>
              </div>
              <div className={styles.priceRow}>
                <span className={styles.priceLabel}>{t('listing.perHour')}</span>
                <span className={styles.priceValue}>
                  {formatPriceMinor(locale, listing.price.perHourMinor)}
                </span>
              </div>
            </div>
          </Card>

          <Card heading={t('listing.owner')}>
            <p className={styles.ownerName}>{listing.owner.name}</p>
            <p className={styles.ownerMeta}>
              {listing.owner.isVerified ? (
                <Badge tone="success">{t('listing.verified')}</Badge>
              ) : null}{' '}
              {t('listing.memberSince')} {memberYear}
            </p>
          </Card>

          <Card heading={t('listing.availability')}>
            <AvailabilityCalendar
              blockedDates={listing.blockedDates}
              todayIso={today.iso}
              initialYear={today.year}
              initialMonth={today.month}
              locale={locale}
              labels={{
                // The Card heading already names the section — the
                // calendar's own title stays empty so it appears once.
                title: '',
                prevMonth: t('listing.prevMonth'),
                nextMonth: t('listing.nextMonth'),
                blocked: t('listing.blocked'),
                today: t('listing.today'),
                weekdays,
              }}
            />
          </Card>

          <div className={styles.bookCta}>
            <Link
              className={styles.ctaLink}
              href={pathForLocale(`/listings/${listing.id}/book`, locale)}
            >
              {t('listing.bookCta')}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
