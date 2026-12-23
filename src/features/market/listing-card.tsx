// ListingCard: one equipment tile in the landing grid and browse results.
// Shows the first photo (or an honest placeholder), the localized type
// name, city and the daily price. Pure presentation — all strings and the
// href arrive via props.
import Link from 'next/link';
import type { Listing } from '@/domain/types/listing';
import type { Locale } from '@/lib/i18n';
import { formatPriceMinor } from '@/lib/locale-format';
import styles from './market.module.css';

export interface ListingCardLabels {
  /** Short unit label after the price, e.g. "per day". */
  perDay: string;
  /** Accessible text for the no-photo placeholder. */
  noPhoto: string;
}

export interface ListingCardProps {
  listing: Listing;
  locale: Locale;
  /** Locale-prefixed detail href, e.g. "/en/listings/abc". */
  href: string;
  labels: ListingCardLabels;
}

export function ListingCard({ listing, locale, href, labels }: ListingCardProps) {
  const typeName = locale === 'ar' ? listing.type.nameAr : listing.type.nameEn;
  const photo = listing.photos[0];
  return (
    <Link href={href} className={`${styles.card} lift-hover`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={styles.cardPhoto} src={photo.url} alt="" />
      ) : (
        <div className={styles.cardPhotoEmpty} role="img" aria-label={labels.noPhoto} />
      )}
      <div className={styles.cardBody}>
        <h3 className={styles.cardTitle}>{listing.title}</h3>
        <p className={styles.cardMeta}>
          {typeName} · {listing.city}
        </p>
        <p className={styles.cardPrice}>
          {formatPriceMinor(locale, listing.price.perDayMinor)}{' '}
          <span className={styles.muted}>{labels.perDay}</span>
        </p>
      </div>
    </Link>
  );
}
