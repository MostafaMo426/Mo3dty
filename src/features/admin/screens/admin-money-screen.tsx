// AdminMoneyScreen: /admin/money — what came in, what went out and what
// was refunded, plus every payment, payout and refund row. All totals are
// server-computed; this screen only displays them.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { formatDateTime, formatPriceMinor } from '@/lib/locale-format';
import type { AdminMoneySummary } from '@/domain/types/admin';
import type { AdminMoneyKind } from '@/domain/types/admin';
import { StatusBadge } from '@/components/status-badge';
import { RecordsTable, type AdminRow } from '../components/records-table';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

const KINDS: AdminMoneyKind[] = ['payment', 'payout', 'refund'];

export function AdminMoneyScreen({
  locale,
  money,
}: {
  locale: Locale;
  money: AdminMoneySummary;
}) {
  const t = (key: MessageKey) => translate(locale, key);

  const tableRows: AdminRow[] = money.rows.map((row) => ({
    id: row.id,
    searchText: `${row.id} ${row.bookingId} ${row.party} ${t(`admin.moneyKind.${row.kind}` as MessageKey)}`,
    filterValue: row.kind,
    cells: [
      t(`admin.moneyKind.${row.kind}` as MessageKey),
      row.bookingId,
      row.party,
      formatPriceMinor(locale, row.amount.amountMinor),
      <StatusBadge
        key="status"
        kind={row.kind === 'payout' ? 'payout' : 'booking'}
        status={row.status}
        label={t(`admin.moneyStatus.${row.status}` as MessageKey)}
      />,
      formatDateTime(locale, row.at),
    ],
    detailTitle: `${t(`admin.moneyKind.${row.kind}` as MessageKey)} — ${row.id}`,
    detail: [
      { label: t('admin.col.kind'), value: t(`admin.moneyKind.${row.kind}` as MessageKey) },
      { label: t('admin.col.bookingId'), value: row.bookingId },
      { label: t('admin.col.party'), value: row.party },
      { label: t('admin.col.amount'), value: formatPriceMinor(locale, row.amount.amountMinor) },
      { label: t('admin.col.status'), value: t(`admin.moneyStatus.${row.status}` as MessageKey) },
      { label: t('admin.col.at'), value: formatDateTime(locale, row.at) },
    ],
  }));

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="money" />
      <section className={styles.section} aria-labelledby="admin-money">
        <h1 id="admin-money" className={styles.sectionTitle}>
          {t('admin.money.title')}
        </h1>
        <p className={styles.recordMeta}>{t('admin.money.subtitle')}</p>
        <div className={styles.moneyGrid}>
          <div className={styles.moneyCard}>
            <span className={styles.moneyLabel}>{t('admin.money.collected')}</span>
            <span className={styles.moneyValue}>
              {formatPriceMinor(locale, money.collected.amountMinor)}
            </span>
          </div>
          <div className={styles.moneyCard}>
            <span className={styles.moneyLabel}>{t('admin.money.paidOut')}</span>
            <span className={styles.moneyValue}>
              {formatPriceMinor(locale, money.paidOut.amountMinor)}
            </span>
          </div>
          <div className={styles.moneyCard}>
            <span className={styles.moneyLabel}>{t('admin.money.refunded')}</span>
            <span className={styles.moneyValue}>
              {formatPriceMinor(locale, money.refunded.amountMinor)}
            </span>
          </div>
        </div>
        <RecordsTable
          columns={[
            { key: 'kind', label: t('admin.col.kind') },
            { key: 'booking', label: t('admin.col.bookingId') },
            { key: 'party', label: t('admin.col.party') },
            { key: 'amount', label: t('admin.col.amount') },
            { key: 'status', label: t('admin.col.status') },
            { key: 'at', label: t('admin.col.at') },
          ]}
          rows={tableRows}
          filterOptions={KINDS.map((kind) => ({
            value: kind,
            label: t(`admin.moneyKind.${kind}` as MessageKey),
          }))}
          labels={{
            searchLabel: t('admin.search.label'),
            searchPlaceholder: t('admin.money.searchPlaceholder'),
            filterLabel: t('admin.filter.kind'),
            filterAll: t('admin.filter.all'),
            detailsOpen: t('admin.details.open'),
            detailsClose: t('admin.details.close'),
            emptyTitle: t('admin.money.emptyTitle'),
            emptyDescription: t('admin.money.emptyDesc'),
            noMatches: t('admin.noMatches'),
          }}
        />
      </section>
    </div>
  );
}
