// Design-system gallery root: composes every component section. Client
// component so the interactive demos (dialog, sheet, toast, pagination,
// direction toggle) can hold state; strings come from the message
// catalogs via translate().
'use client';

import { useState } from 'react';
import { translate } from '@/lib/i18n';
import { Button } from '@/components/button';
import styles from './gallery.module.css';
import { ButtonsSection } from './sections-buttons';
import { FieldsSection } from './sections-fields';
import { DataSection } from './sections-data';
import { OverlaySection } from './sections-overlay';
import { FeedbackSection } from './sections-feedback';

export function Gallery() {
  const t = (key: Parameters<typeof translate>[1]) => translate('ar', key);
  const [direction, setDirection] = useState<'rtl' | 'ltr'>('rtl');
  return (
    <main className={styles.gallery}>
      <div className={styles.row} style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>{t('ds.title')}</h1>
          <p className={styles.subtitle}>{t('ds.subtitle')}</p>
        </div>
        <div className={styles.row} role="group" aria-label={t('ds.direction')}>
          <Button
            variant={direction === 'rtl' ? 'primary' : 'ghost'}
            onClick={() => setDirection('rtl')}
            aria-pressed={direction === 'rtl'}
          >
            {t('ds.rtl')}
          </Button>
          <Button
            variant={direction === 'ltr' ? 'primary' : 'ghost'}
            onClick={() => setDirection('ltr')}
            aria-pressed={direction === 'ltr'}
          >
            {t('ds.ltr')}
          </Button>
        </div>
      </div>
      <div dir={direction} lang={direction === 'rtl' ? 'ar' : 'en'}>
        <ButtonsSection locale={direction === 'rtl' ? 'ar' : 'en'} />
        <FieldsSection locale={direction === 'rtl' ? 'ar' : 'en'} />
        <DataSection locale={direction === 'rtl' ? 'ar' : 'en'} />
        <OverlaySection locale={direction === 'rtl' ? 'ar' : 'en'} />
        <FeedbackSection locale={direction === 'rtl' ? 'ar' : 'en'} />
      </div>
    </main>
  );
}
