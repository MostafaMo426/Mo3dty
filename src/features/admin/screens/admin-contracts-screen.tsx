// AdminContractsScreen: /admin/contracts — every signed (or draft/void)
// contract record: booking, renter, owner, window, total and status.
// Search across names and booking id, filter by status, row opens detail.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { formatDateTime, formatPriceMinor } from '@/lib/locale-format';
import type { AdminContractRow } from '@/domain/types/admin';
import type { ContractStatus } from '@/domain/types/contract';
import { StatusBadge } from '@/components/status-badge';
import { RecordsTable, type AdminRow } from '../components/records-table';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

const STATUSES: ContractStatus[] = ['draft', 'signed', 'void'];

export function AdminContractsScreen({
  locale,
  rows,
}: {
  locale: Locale;
  rows: AdminContractRow[];
}) {
  const t = (key: MessageKey) => translate(locale, key);

  const tableRows: AdminRow[] = rows.map(({ contract, listingTitle }) => ({
    id: contract.id,
    searchText: `${contract.id} ${contract.bookingId} ${listingTitle} ${contract.renter.legalName} ${contract.owner.legalName}`,
    filterValue: contract.status,
    cells: [
      contract.id,
      contract.bookingId,
      listingTitle,
      contract.renter.legalName,
      contract.owner.legalName,
      formatPriceMinor(locale, contract.total.amountMinor),
      <StatusBadge
        key="status"
        kind="contract"
        status={contract.status}
        label={t(`owner.contractStatus.${contract.status}` as MessageKey)}
      />,
    ],
    detailTitle: `${t('admin.contracts.title')} — ${contract.id}`,
    detail: [
      { label: t('admin.col.bookingId'), value: contract.bookingId },
      { label: t('admin.col.listing'), value: listingTitle },
      { label: t('admin.col.renter'), value: contract.renter.legalName },
      { label: t('admin.col.owner'), value: contract.owner.legalName },
      {
        label: t('admin.col.window'),
        value: `${contract.startDate} — ${contract.endDate}`,
      },
      {
        label: t('admin.col.total'),
        value: formatPriceMinor(locale, contract.total.amountMinor),
      },
      {
        label: t('admin.col.status'),
        value: t(`owner.contractStatus.${contract.status}` as MessageKey),
      },
      {
        label: t('admin.col.signedAt'),
        value: contract.signedAt ? formatDateTime(locale, contract.signedAt) : t('admin.none'),
      },
      { label: t('admin.col.signature'), value: contract.signatureKind ?? t('admin.none') },
      { label: t('admin.col.template'), value: `${contract.templateId} v${contract.templateVersion}` },
    ],
  }));

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="contracts" />
      <section className={styles.section} aria-labelledby="admin-contracts">
        <h1 id="admin-contracts" className={styles.sectionTitle}>
          {t('admin.contracts.title')}
        </h1>
        <p className={styles.recordMeta}>{t('admin.contracts.subtitle')}</p>
        <RecordsTable
          columns={[
            { key: 'id', label: t('admin.col.contractId') },
            { key: 'booking', label: t('admin.col.bookingId') },
            { key: 'listing', label: t('admin.col.listing') },
            { key: 'renter', label: t('admin.col.renter') },
            { key: 'owner', label: t('admin.col.owner') },
            { key: 'total', label: t('admin.col.total') },
            { key: 'status', label: t('admin.col.status') },
          ]}
          rows={tableRows}
          filterOptions={STATUSES.map((status) => ({
            value: status,
            label: t(`owner.contractStatus.${status}` as MessageKey),
          }))}
          labels={{
            searchLabel: t('admin.search.label'),
            searchPlaceholder: t('admin.contracts.searchPlaceholder'),
            filterLabel: t('admin.filter.status'),
            filterAll: t('admin.filter.all'),
            detailsOpen: t('admin.details.open'),
            detailsClose: t('admin.details.close'),
            emptyTitle: t('admin.contracts.emptyTitle'),
            emptyDescription: t('admin.contracts.emptyDesc'),
            noMatches: t('admin.noMatches'),
          }}
        />
      </section>
    </div>
  );
}
