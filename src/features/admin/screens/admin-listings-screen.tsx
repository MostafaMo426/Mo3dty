// AdminListingsScreen: /admin/listings — every listing with owner,
// city, day price and review status. Search by title/owner/city, filter
// by status, row opens the detail sheet.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { formatDate, formatPriceMinor } from '@/lib/locale-format';
import type { AdminListingRow } from '@/domain/types/admin';
import type { ListingStatus } from '@/domain/types/listing';
import { StatusBadge } from '@/components/status-badge';
import { RecordsTable, type AdminRow } from '../components/records-table';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

const STATUSES: ListingStatus[] = [
  'draft',
  'pending_approval',
  'approved',
  'rejected',
  'suspended',
  'hidden',
];

export function AdminListingsScreen({
  locale,
  rows,
}: {
  locale: Locale;
  rows: AdminListingRow[];
}) {
  const t = (key: MessageKey) => translate(locale, key);

  const tableRows: AdminRow[] = rows.map(({ listing, ownerName }) => ({
    id: listing.id,
    searchText: `${listing.title} ${ownerName} ${listing.city} ${
      locale === 'ar' ? listing.type.nameAr : listing.type.nameEn
    }`,
    filterValue: listing.status,
    cells: [
      listing.title,
      locale === 'ar' ? listing.type.nameAr : listing.type.nameEn,
      `${listing.city}`,
      ownerName,
      formatPriceMinor(locale, listing.price.perDayMinor),
      <StatusBadge
        key="status"
        kind="listing"
        status={listing.status}
        label={t(`owner.status.${listing.status}` as MessageKey)}
      />,
    ],
    detailTitle: listing.title,
    detail: [
      { label: t('admin.col.type'), value: locale === 'ar' ? listing.type.nameAr : listing.type.nameEn },
      { label: t('admin.col.city'), value: listing.city },
      { label: t('admin.col.owner'), value: ownerName },
      { label: t('admin.col.pricePerDay'), value: formatPriceMinor(locale, listing.price.perDayMinor) },
      {
        label: t('admin.col.status'),
        value: t(`owner.status.${listing.status}` as MessageKey),
      },
      { label: t('admin.col.photos'), value: listing.photos.length },
      {
        label: t('admin.col.blocked'),
        value:
          listing.blockedDates.length === 0
            ? t('admin.none')
            : listing.blockedDates
                .map((range) => `${range.startDate} — ${range.endDate}`)
                .join(' · '),
      },
      { label: t('admin.col.created'), value: formatDate(locale, listing.createdAt) },
    ],
  }));

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="listings" />
      <section className={styles.section} aria-labelledby="admin-listings">
        <h1 id="admin-listings" className={styles.sectionTitle}>
          {t('admin.listings.title')}
        </h1>
        <p className={styles.recordMeta}>{t('admin.listings.subtitle')}</p>
        <RecordsTable
          columns={[
            { key: 'title', label: t('admin.col.title') },
            { key: 'type', label: t('admin.col.type') },
            { key: 'city', label: t('admin.col.city') },
            { key: 'owner', label: t('admin.col.owner') },
            { key: 'price', label: t('admin.col.pricePerDay') },
            { key: 'status', label: t('admin.col.status') },
          ]}
          rows={tableRows}
          filterOptions={STATUSES.map((status) => ({
            value: status,
            label: t(`owner.status.${status}` as MessageKey),
          }))}
          labels={{
            searchLabel: t('admin.search.label'),
            searchPlaceholder: t('admin.listings.searchPlaceholder'),
            filterLabel: t('admin.filter.status'),
            filterAll: t('admin.filter.all'),
            detailsOpen: t('admin.details.open'),
            detailsClose: t('admin.details.close'),
            emptyTitle: t('admin.listings.emptyTitle'),
            emptyDescription: t('admin.listings.emptyDesc'),
            noMatches: t('admin.noMatches'),
          }}
        />
      </section>
    </div>
  );
}
