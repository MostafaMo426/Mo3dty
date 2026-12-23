// AdminSettingsScreen: /admin/settings — the site settings in force:
// commission percent and the cancellation split. Read-only for now; when
// no settings exist the screen says so honestly instead of guessing.
import { translate } from '@/lib/i18n';
import type { Locale, MessageKey } from '@/lib/i18n';
import { formatDateTime } from '@/lib/locale-format';
import type { AdminSettings } from '@/domain/types/admin';
import { EmptyState } from '@/components/feedback';
import { SectionNav } from '../components/section-nav';
import styles from '../admin.module.css';

export function AdminSettingsScreen({
  locale,
  settings,
}: {
  locale: Locale;
  settings: AdminSettings | null;
}) {
  const t = (key: MessageKey) => translate(locale, key);

  return (
    <div className={styles.page}>
      <SectionNav locale={locale} current="settings" />
      <section className={styles.section} aria-labelledby="admin-settings">
        <h1 id="admin-settings" className={styles.sectionTitle}>
          {t('admin.settings.title')}
        </h1>
        <p className={styles.recordMeta}>{t('admin.settings.subtitle')}</p>
        {settings === null ? (
          <EmptyState
            title={t('admin.settings.emptyTitle')}
            description={t('admin.settings.emptyDesc')}
          />
        ) : (
          <dl className={styles.detailList}>
            <div className={styles.detailRow}>
              <dt className={styles.detailLabel}>{t('admin.settings.commission')}</dt>
              <dd className={styles.detailValue}>{settings.commissionPercent}%</dd>
            </div>
            <div className={styles.detailRow}>
              <dt className={styles.detailLabel}>{t('admin.settings.cancellation')}</dt>
              <dd className={styles.detailValue}>
                {settings.cancellationTerms
                  ? t('admin.settings.termsSet')
                  : t('admin.settings.termsUnset')}
              </dd>
            </div>
            {settings.cancellationTerms ? (
              <>
                <div className={styles.detailRow}>
                  <dt className={styles.detailLabel}>{t('admin.settings.clientRefund')}</dt>
                  <dd className={styles.detailValue}>
                    {settings.cancellationTerms.clientRefundPercent}%
                  </dd>
                </div>
                <div className={styles.detailRow}>
                  <dt className={styles.detailLabel}>{t('admin.settings.ownerShare')}</dt>
                  <dd className={styles.detailValue}>
                    {settings.cancellationTerms.ownerPercent}%
                  </dd>
                </div>
                <div className={styles.detailRow}>
                  <dt className={styles.detailLabel}>{t('admin.settings.siteShare')}</dt>
                  <dd className={styles.detailValue}>
                    {settings.cancellationTerms.sitePercent}%
                  </dd>
                </div>
              </>
            ) : null}
            <div className={styles.detailRow}>
              <dt className={styles.detailLabel}>{t('admin.settings.updatedAt')}</dt>
              <dd className={styles.detailValue}>
                {settings.updatedAt ? formatDateTime(locale, settings.updatedAt) : '—'}
              </dd>
            </div>
          </dl>
        )}
      </section>
    </div>
  );
}
