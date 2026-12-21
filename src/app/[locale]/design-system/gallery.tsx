// Design-system gallery root: composes every component section. Client
// component so the interactive demos (dialog, sheet, toast, pagination,
// direction toggle) can hold state; strings come from the message
// catalogs via translate().
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { translate } from '@/lib/i18n';
import { Button } from '@/components/button';
import styles from './gallery.module.css';
import { ButtonsSection } from './sections-buttons';
import { FieldsSection } from './sections-fields';
import { DataSection } from './sections-data';
import { OverlaySection } from './sections-overlay';
import { FeedbackSection } from './sections-feedback';
import { BrandSection } from './sections-brand';

export function Gallery({
  routeLocale,
  initialDirection = 'rtl',
}: {
  routeLocale: 'ar' | 'en';
  initialDirection?: 'rtl' | 'ltr';
}) {
  const [direction, setDirection] = useState<'rtl' | 'ltr'>(initialDirection);
  // One toggle drives direction and locale together: rtl is Arabic, ltr is English.
  const locale = direction === 'rtl' ? 'ar' : 'en';
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  // Internal links keep the ROUTE locale, not the demo toggle's locale.
  const routePrefix = routeLocale === 'en' ? '/en' : '';
  return (
    <main className={styles.gallery}>
      <div className={styles.row} style={{ justifyContent: 'space-between' }} dir={direction}>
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
      <div dir={direction} lang={locale}>
        <ButtonsSection locale={locale} />
        <FieldsSection locale={locale} />
        <DataSection locale={locale} />
        <OverlaySection locale={locale} />
        <FeedbackSection locale={locale} />
        <BrandSection locale={locale} />
        <section className={styles.section}>
          <h2>{t('ds.breakpoints')}</h2>
          <p className={styles.subtitle}>{t('ds.breakpointsDesc')}</p>
          <div>
            <Link href={`${routePrefix}/design-system/breakpoints`}>
              <Button variant="secondary">{t('ds.breakpoints')}</Button>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
