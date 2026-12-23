// AdminBookingsScreen: /admin/bookings — every booking with the machine,
// the client, the owner, the window and the total. Search across all
// names, filter by status, row opens the detail sheet.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { formatPriceMinor } from '@/lib/locale-format';
import type { AdminBookingRow } from '@/domain/types/admin';
import type { BookingStatus } from '@/domain/types/booking';
import { StatusBadge } from '@/components/status-badge';
import { RecordsTable, type AdminRow } from '../components/records-table';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

const STATUSES: BookingStatus[] = [
  'pending_payment',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
  'expired',
];

export function AdminBookingsScreen({
  locale,
  rows,
}: {
  locale: Locale;
  rows: AdminBookingRow[];
}) {
  const t = (key: MessageKey) => translate(locale, key);

  const tableRows: AdminRow[] = rows.map(
    ({ booking, listingTitle, clientName, ownerName }) => ({
      id: booking.id,
      searchText: `${booking.id} ${listingTitle} ${clientName} ${ownerName}`,
      filterValue: booking.status,
      cells: [
        booking.id,
        listingTitle,
        clientName,
        ownerName,
        `${booking.startDate} — ${booking.endDate}`,
        formatPriceMinor(locale, booking.totals.total.amountMinor),
        <StatusBadge
          key="status"
          kind="booking"
          status={booking.status}
          label={t(`owner.bookingStatus.${booking.status}` as MessageKey)}
        />,
      ],
      detailTitle: `${listingTitle} — ${booking.id}`,
      detail: [
        { label: t('admin.col.listing'), value: listingTitle },
        { label: t('admin.col.client'), value: clientName },
        { label: t('admin.col.owner'), value: ownerName },
        {
          label: t('admin.col.window'),
          value: `${booking.startDate} — ${booking.endDate}`,
        },
        {
          label: t('admin.col.subtotal'),
          value: formatPriceMinor(locale, booking.totals.subtotal.amountMinor),
        },
        {
          label: t('admin.col.commission'),
          value: formatPriceMinor(locale, booking.totals.commission.amountMinor),
        },
        {
          label: t('admin.col.ownerShare'),
          value: formatPriceMinor(locale, booking.totals.ownerShare.amountMinor),
        },
        {
          label: t('admin.col.total'),
          value: formatPriceMinor(locale, booking.totals.total.amountMinor),
        },
        {
          label: t('admin.col.status'),
          value: t(`owner.bookingStatus.${booking.status}` as MessageKey),
        },
        {
          label: t('admin.col.cancelled'),
          value: booking.cancellation
            ? t('admin.yes')
            : t('admin.no'),
        },
      ],
    }),
  );

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="bookings" />
      <section className={styles.section} aria-labelledby="admin-bookings">
        <h1 id="admin-bookings" className={styles.sectionTitle}>
          {t('admin.bookings.title')}
        </h1>
        <p className={styles.recordMeta}>{t('admin.bookings.subtitle')}</p>
        <RecordsTable
          columns={[
            { key: 'id', label: t('admin.col.bookingId') },
            { key: 'listing', label: t('admin.col.listing') },
            { key: 'client', label: t('admin.col.client') },
            { key: 'owner', label: t('admin.col.owner') },
            { key: 'window', label: t('admin.col.window') },
            { key: 'total', label: t('admin.col.total') },
            { key: 'status', label: t('admin.col.status') },
          ]}
          rows={tableRows}
          filterOptions={STATUSES.map((status) => ({
            value: status,
            label: t(`owner.bookingStatus.${status}` as MessageKey),
          }))}
          labels={{
            searchLabel: t('admin.search.label'),
            searchPlaceholder: t('admin.bookings.searchPlaceholder'),
            filterLabel: t('admin.filter.status'),
            filterAll: t('admin.filter.all'),
            detailsOpen: t('admin.details.open'),
            detailsClose: t('admin.details.close'),
            emptyTitle: t('admin.bookings.emptyTitle'),
            emptyDescription: t('admin.bookings.emptyDesc'),
            noMatches: t('admin.noMatches'),
          }}
        />
      </section>
    </div>
  );
}
