// SectionNav: the admin dashboard's section switcher — one link per
// admin area plus the overview. Plain links, so it works without JS.
import Link from 'next/link';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { ADMIN_SECTIONS, type AdminSection } from '../admin-data';
import styles from '../admin.module.css';

const SECTION_KEYS: Record<AdminSection, MessageKey> = {
  users: 'admin.section.users',
  listings: 'admin.section.listings',
  bookings: 'admin.section.bookings',
  money: 'admin.section.money',
  contracts: 'admin.section.contracts',
  audit: 'admin.section.audit',
  demand: 'admin.section.demand',
  settings: 'admin.section.settings',
  verification: 'admin.section.verification',
};

export function SectionNav({
  locale,
  current,
}: {
  locale: Locale;
  /** 'overview' on /admin, otherwise the active section key. */
  current: AdminSection | 'overview';
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const base = pathForLocale('/admin', locale);
  const items: { href: string; label: string; active: boolean }[] = [
    { href: base, label: t('admin.section.overview'), active: current === 'overview' },
    ...ADMIN_SECTIONS.map((section) => ({
      href: `${base}/${section}`,
      label: t(SECTION_KEYS[section]),
      active: current === section,
    })),
  ];
  return (
    <nav className={styles.sectionNav} data-tour="admin-sections" aria-label={t('admin.nav.label')}>
      <ul className={styles.sectionNavList}>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={item.active ? styles.sectionLinkActive : styles.sectionLink}
              aria-current={item.active ? 'page' : undefined}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
