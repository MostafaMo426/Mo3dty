// Gallery section: every Button variant and state.
'use client';

import { translate } from '@/lib/i18n';
import { Button } from '@/components/button';
import { Tooltip } from '@/components/tooltip';
import styles from './gallery.module.css';

export function ButtonsSection({ locale }: { locale: 'ar' | 'en' }) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  return (
    <section className={styles.section}>
      <h2>{t('ds.buttons')}</h2>
      <div className={styles.row}>
        <Button>{t('ds.primary')}</Button>
        <Button variant="secondary">{t('ds.secondary')}</Button>
        <Button variant="ghost">{t('ds.ghost')}</Button>
        <Button disabled>{t('ds.disabled')}</Button>
        <Button loading>{t('ds.loading')}</Button>
      </div>
      <div className={styles.row}>
        <Tooltip content={t('ds.tooltip')}>
          <Button variant="secondary">{t('ds.withTooltip')}</Button>
        </Tooltip>
      </div>
    </section>
  );
}
