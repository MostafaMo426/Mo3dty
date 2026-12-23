// AdminDemandScreen: /admin/demand — per equipment type, how much supply
// is approved, how many bookings it drew and the revenue it produced.
// This is the "what is wanted" read surface for the catalogue decisions.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { formatPriceMinor } from '@/lib/locale-format';
import type { DemandRow } from '@/domain/types/admin';
import { RecordsTable, type AdminRow } from '../components/records-table';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

export function AdminDemandScreen({
  locale,
  rows,
}: {
  locale: Locale;
  rows: DemandRow[];
}) {
  const t = (key: MessageKey) => translate(locale, key);

  const tableRows: AdminRow[] = rows.map((row) => {
    const typeName = locale === 'ar' ? row.type.nameAr : row.type.nameEn;
    return {
      id: row.type.id,
      searchText: `${typeName} ${row.type.slug}`,
      cells: [
        typeName,
        String(row.approvedListings),
        String(row.bookings),
        formatPriceMinor(locale, row.revenue.amountMinor),
      ],
      detailTitle: typeName,
      detail: [
        { label: t('admin.col.type'), value: typeName },
        { label: t('admin.demand.listings'), value: row.approvedListings },
        { label: t('admin.demand.bookings'), value: row.bookings },
        {
          label: t('admin.demand.revenue'),
          value: formatPriceMinor(locale, row.revenue.amountMinor),
        },
      ],
    };
  });

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="demand" />
      <section className={styles.section} aria-labelledby="admin-demand">
        <h1 id="admin-demand" className={styles.sectionTitle}>
          {t('admin.demand.title')}
        </h1>
        <p className={styles.recordMeta}>{t('admin.demand.subtitle')}</p>
        <RecordsTable
          columns={[
            { key: 'type', label: t('admin.col.type') },
            { key: 'listings', label: t('admin.demand.listings') },
            { key: 'bookings', label: t('admin.demand.bookings') },
            { key: 'revenue', label: t('admin.demand.revenue') },
          ]}
          rows={tableRows}
          labels={{
            searchLabel: t('admin.search.label'),
            searchPlaceholder: t('admin.demand.searchPlaceholder'),
            filterLabel: t('admin.filter.status'),
            filterAll: t('admin.filter.all'),
            detailsOpen: t('admin.details.open'),
            detailsClose: t('admin.details.close'),
            emptyTitle: t('admin.demand.emptyTitle'),
            emptyDescription: t('admin.demand.emptyDesc'),
            noMatches: t('admin.noMatches'),
          }}
        />
      </section>
    </div>
  );
}
