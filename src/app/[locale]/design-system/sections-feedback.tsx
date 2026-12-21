// Gallery section: Skeleton, EmptyState and ErrorState with retry.
'use client';

import { useState } from 'react';
import { translate } from '@/lib/i18n';
import { Button } from '@/components/button';
import { EmptyState, ErrorState } from '@/components/feedback';
import { Skeleton } from '@/components/skeleton';
import styles from './gallery.module.css';

export function FeedbackSection({ locale }: { locale: 'ar' | 'en' }) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const [attempts, setAttempts] = useState(0);
  return (
    <section className={styles.section}>
      <h2>{t('ds.feedback')}</h2>
      <div className={styles.stack}>
        <Skeleton lines={3} />
        <Skeleton variant="box" height="6rem" />
      </div>
      <EmptyState
        title={t('ds.emptyTitle')}
        description={t('ds.emptyDesc')}
        action={<Button variant="primary">{t('ds.emptyAction')}</Button>}
      />
      <ErrorState
        title={t('ds.errorTitle')}
        message={t('ds.errorMsg')}
        retryLabel={t('ds.retry')}
        onRetry={() => setAttempts((count) => count + 1)}
      />
      <p className={styles.stack} style={{ margin: 0 }}>
        {t('ds.retryCount')}: {attempts}
      </p>
    </section>
  );
}
