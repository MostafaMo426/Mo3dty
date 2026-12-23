// AdminAuditScreen: /admin/audit — the append-only change log, newest
// first. Each entry shows who did what, when, and the before/after
// values. There is deliberately no edit or delete control anywhere:
// the log is the record of what happened and nothing may rewrite it.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { formatDateTime } from '@/lib/locale-format';
import type { AuditEntry } from '@/domain/types/admin';
import { RecordsTable, type AdminRow } from '../components/records-table';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

/** Render an audit before/after value for a human reader. */
function auditValue(locale: Locale, value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (value instanceof Date) return formatDateTime(locale, value);
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export function AdminAuditScreen({
  locale,
  rows,
}: {
  locale: Locale;
  rows: AuditEntry[];
}) {
  const t = (key: MessageKey) => translate(locale, key);

  // Entity types present in the data drive the filter options, so the
  // filter always matches real values instead of a guessed list.
  const entityTypes = [...new Set(rows.map((row) => row.entityType))];

  const tableRows: AdminRow[] = rows.map((entry) => ({
    id: entry.id,
    searchText: `${entry.actor.name} ${entry.action} ${entry.entityType} ${entry.entityId}`,
    filterValue: entry.entityType,
    cells: [
      formatDateTime(locale, entry.at),
      `${entry.actor.name} (${t(`admin.role.${entry.actor.role}` as MessageKey)})`,
      entry.action,
      `${entry.entityType} · ${entry.entityId}`,
    ],
    detailTitle: `${entry.action} — ${entry.entityId}`,
    detail: [
      { label: t('admin.audit.when'), value: formatDateTime(locale, entry.at) },
      {
        label: t('admin.audit.who'),
        value: `${entry.actor.name} (${t(`admin.role.${entry.actor.role}` as MessageKey)})`,
      },
      { label: t('admin.audit.action'), value: entry.action },
      { label: t('admin.audit.entity'), value: `${entry.entityType} · ${entry.entityId}` },
      { label: t('admin.audit.before'), value: auditValue(locale, entry.before) },
      { label: t('admin.audit.after'), value: auditValue(locale, entry.after) },
    ],
  }));

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="audit" />
      <section className={styles.section} aria-labelledby="admin-audit">
        <h1 id="admin-audit" className={styles.sectionTitle}>
          {t('admin.audit.title')}
        </h1>
        <p className={styles.recordMeta}>{t('admin.audit.subtitle')}</p>
        <p className={styles.auditNote}>{t('admin.audit.appendOnly')}</p>
        <RecordsTable
          columns={[
            { key: 'when', label: t('admin.audit.when') },
            { key: 'who', label: t('admin.audit.who') },
            { key: 'action', label: t('admin.audit.action') },
            { key: 'entity', label: t('admin.audit.entity') },
          ]}
          rows={tableRows}
          filterOptions={entityTypes.map((type) => ({ value: type, label: type }))}
          labels={{
            searchLabel: t('admin.search.label'),
            searchPlaceholder: t('admin.audit.searchPlaceholder'),
            filterLabel: t('admin.filter.entity'),
            filterAll: t('admin.filter.all'),
            detailsOpen: t('admin.details.open'),
            detailsClose: t('admin.details.close'),
            emptyTitle: t('admin.audit.emptyTitle'),
            emptyDescription: t('admin.audit.emptyDesc'),
            noMatches: t('admin.noMatches'),
          }}
        />
      </section>
    </div>
  );
}
