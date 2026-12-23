// AdminUsersScreen: /admin/users — every account with its role,
// verification state and activity counts. Search by name/email, filter
// by role, row opens the detail sheet.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { formatDate } from '@/lib/locale-format';
import type { AdminUserRow } from '@/domain/types/admin';
import type { UserRole } from '@/domain/types/user';
import { RecordsTable, type AdminRow } from '../components/records-table';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

const ROLES: UserRole[] = ['client', 'owner', 'admin'];

export function AdminUsersScreen({
  locale,
  rows,
}: {
  locale: Locale;
  rows: AdminUserRow[];
}) {
  const t = (key: MessageKey) => translate(locale, key);

  const tableRows: AdminRow[] = rows.map(({ user, listings, bookings }) => ({
    id: user.id,
    searchText: `${user.name} ${user.email} ${user.phone ?? ''}`,
    filterValue: user.role,
    cells: [
      user.name,
      user.email,
      t(`admin.role.${user.role}` as MessageKey),
      user.isVerified ? t('admin.userVerified') : t('admin.userUnverified'),
      String(listings),
      String(bookings),
      formatDate(locale, user.createdAt),
    ],
    detailTitle: user.name,
    detail: [
      { label: t('admin.col.email'), value: user.email },
      { label: t('admin.col.phone'), value: user.phone ?? '—' },
      { label: t('admin.col.role'), value: t(`admin.role.${user.role}` as MessageKey) },
      {
        label: t('admin.col.verified'),
        value: user.isVerified ? t('admin.userVerified') : t('admin.userUnverified'),
      },
      { label: t('admin.col.listings'), value: listings },
      { label: t('admin.col.bookings'), value: bookings },
      { label: t('admin.col.joined'), value: formatDate(locale, user.createdAt) },
    ],
  }));

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="users" />
      <section className={styles.section} aria-labelledby="admin-users">
        <h1 id="admin-users" className={styles.sectionTitle}>
          {t('admin.users.title')}
        </h1>
        <p className={styles.recordMeta}>{t('admin.users.subtitle')}</p>
        <RecordsTable
          columns={[
            { key: 'name', label: t('admin.col.name') },
            { key: 'email', label: t('admin.col.email') },
            { key: 'role', label: t('admin.col.role') },
            { key: 'verified', label: t('admin.col.verified') },
            { key: 'listings', label: t('admin.col.listings') },
            { key: 'bookings', label: t('admin.col.bookings') },
            { key: 'joined', label: t('admin.col.joined') },
          ]}
          rows={tableRows}
          filterOptions={ROLES.map((role) => ({
            value: role,
            label: t(`admin.role.${role}` as MessageKey),
          }))}
          labels={{
            searchLabel: t('admin.search.label'),
            searchPlaceholder: t('admin.users.searchPlaceholder'),
            filterLabel: t('admin.filter.role'),
            filterAll: t('admin.filter.all'),
            detailsOpen: t('admin.details.open'),
            detailsClose: t('admin.details.close'),
            emptyTitle: t('admin.users.emptyTitle'),
            emptyDescription: t('admin.users.emptyDesc'),
            noMatches: t('admin.noMatches'),
          }}
        />
      </section>
    </div>
  );
}
