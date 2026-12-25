// AdminDashboardScreen: /admin — the overview. One stat card per admin
// section with its real record count, each linking into that section, so
// a non-technical reader can see at a glance what exists on the site.
import Link from 'next/link';
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import type { AdminOverview } from '../admin-data';
import { HelpButton } from '@/components/help-button';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

export function AdminDashboardScreen({
  locale,
  overview,
}: {
  locale: Locale;
  overview: AdminOverview;
}) {
  const t = (key: MessageKey) => translate(locale, key);
  const base = pathForLocale('/admin', locale);

  const cards: { href: string; label: MessageKey; value: number }[] = [
    { href: `${base}/users`, label: 'admin.stat.users', value: overview.users },
    { href: `${base}/listings`, label: 'admin.stat.listings', value: overview.listings },
    { href: `${base}/bookings`, label: 'admin.stat.bookings', value: overview.bookings },
    { href: `${base}/contracts`, label: 'admin.stat.contracts', value: overview.contracts },
    { href: `${base}/audit`, label: 'admin.stat.audit', value: overview.auditEntries },
  ];

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="overview" />
      <section className={styles.section} aria-labelledby="admin-overview">
        <div className={styles.sectionHead}>
          <h1 id="admin-overview" className={styles.sectionTitle}>
            {t('admin.overview.title')}
          </h1>
          <HelpButton tour="admin" label={t('help.admin')} />
        </div>
        <p className={styles.recordMeta}>{t('admin.overview.subtitle')}</p>
        <p>
          <Link className={`${styles.tourLink} lift-hover`} href={`${base}?tour=admin`}>
            {t('tour.replayAdmin')}
          </Link>
        </p>
        <div className={styles.statGrid}>
          {/* Online now has no section behind it, so it is a plain stat,
              never a link — the same markup and styling as the cards. */}
          <div className={styles.stat} data-tour="admin-online-now">
            <span className={styles.statLabel}>{t('admin.stat.onlineNow')}</span>
            <span className={styles.statValue}>{overview.onlineNow}</span>
          </div>
          {cards.map((card) => (
            <Link key={card.href} href={card.href} className={styles.stat}>
              <span className={styles.statLabel}>{t(card.label)}</span>
              <span className={styles.statValue}>{card.value}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
