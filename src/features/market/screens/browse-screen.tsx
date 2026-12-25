// BrowseScreen: /listings — the filter bar, results grid and the honest
// empty state when nothing matches. Server component; the interactive
// controls are a client island. Error and skeleton states live in the
// route's error.tsx / loading.tsx.
import Link from 'next/link';
import type { EquipmentType } from '@/domain/types/equipment-type';
import type { Listing } from '@/domain/types/listing';
import type { ListingQuery } from '@/domain/rules/listing-search';
import { translate } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { EmptyState } from '@/components/feedback';
import { HelpButton } from '@/components/help-button';
import { ListingCard } from '../listing-card';
import { BrowseControls } from '../browse-controls';
import styles from '../market.module.css';

export interface BrowseScreenProps {
  locale: Locale;
  query: ListingQuery;
  results: Listing[];
  types: EquipmentType[];
}

export function BrowseScreen({ locale, query, results, types }: BrowseScreenProps) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const browseBase = pathForLocale('/listings', locale);
  const hasFilters = Boolean(query.typeSlug || query.city?.trim());

  return (
    <>
      <div className={styles.sectionHead}>
        <h1 className={styles.sectionTitle}>{t('browse.title')}</h1>
        <HelpButton role="client" label={t('help.renter')} />
      </div>
      <BrowseControls
        locale={locale}
        typeSlug={query.typeSlug}
        city={query.city}
        sort={query.sort}
        types={types.map((type) => ({
          slug: type.slug,
          name: locale === 'ar' ? type.nameAr : type.nameEn,
        }))}
        labels={{
          category: t('browse.category'),
          allCategories: t('browse.allCategories'),
          city: t('browse.city'),
          cityPlaceholder: t('browse.cityPlaceholder'),
          sort: t('browse.sort'),
          sortOptions: {
            newest: t('browse.sortNewest'),
            price_asc: t('browse.sortPriceAsc'),
            price_desc: t('browse.sortPriceDesc'),
            title: t('browse.sortTitle'),
          },
          apply: t('browse.apply'),
        }}
      />
      {results.length === 0 ? (
        <EmptyState
          title={t('browse.emptyTitle')}
          description={t('browse.emptyDesc')}
          action={
            hasFilters ? (
              <Link className={`${styles.ctaLinkSecondary} lift-hover`} href={browseBase}>
                {t('browse.emptyReset')}
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className={styles.grid} data-tour="browse-grid">
          {results.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              locale={locale}
              href={pathForLocale(`/listings/${listing.id}`, locale)}
              labels={{
                perDay: t('listing.perDay'),
                noPhoto: t('listing.noPhoto'),
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
