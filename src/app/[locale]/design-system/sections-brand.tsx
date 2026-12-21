// Gallery section: the brand in one place — mark, wordmarks, lockups,
// colour/type/spacing scales and the scroll identity. Theme and
// direction come from the gallery's own toggles, like every section.
'use client';

import { APP_NAME } from '@/lib/app-name';
import { translate } from '@/lib/i18n';
import { BrandMark } from '@/brand/brand-mark';
import { BrandLockup, BrandWordmark } from '@/brand/brand-lockup';
import { BrandScroll } from '@/brand/brand-scroll';
import { EmptyState } from '@/components/feedback';
import styles from './sections-brand.module.css';
import galleryStyles from './gallery.module.css';

const TYPE_SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', 'display'] as const;
const SPACES = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const SWATCHES = [
  ['ds.brandPage', '--color-page'],
  ['ds.brandSurface', '--color-surface'],
  ['ds.brandText', '--color-text'],
  ['ds.brandMuted', '--color-text-muted'],
  ['ds.brandYellow', '--color-yellow'],
  ['ds.brandOnYellow', '--color-on-yellow'],
] as const;

export function BrandSection({ locale }: { locale: 'ar' | 'en' }) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  return (
    <section className={galleryStyles.section}>
      <h2>{t('ds.brand')}</h2>

      <div className={styles.subhead}>{t('ds.brandLogos')}</div>
      <div className={galleryStyles.row}>
        <BrandMark size={24} label={t('ds.brandMark')} />
        <BrandWordmark variant="ar" height={32} />
        <BrandWordmark variant="latin" height={32} />
      </div>
      <div className={galleryStyles.row}>
        <BrandLockup wordmark="ar" wordmarkHeight={28} label={APP_NAME} />
        <BrandLockup wordmark="latin" wordmarkHeight={28} label={APP_NAME} />
        <BrandLockup wordmark="ar" variant="stacked" wordmarkHeight={36} label={APP_NAME} />
      </div>

      <div className={styles.subhead}>{t('ds.brandColors')}</div>
      <div className={styles.swatches}>
        {SWATCHES.map(([key, token]) => (
          <div key={token} className={styles.swatch}>
            <span className={styles.chip} style={{ background: `var(${token})` }} />
            <span className={styles.swatchLabel}>{t(key)}</span>
            <code className={styles.swatchToken}>{token}</code>
          </div>
        ))}
      </div>

      <div className={styles.subhead}>{t('ds.brandType')}</div>
      <div className={styles.typeScale}>
        {TYPE_SIZES.map((size) => (
          <div key={size} className={styles.typeRow}>
            <code className={styles.typeToken}>--text-{size}</code>
            <span className={styles.typeAr} style={{ fontSize: `var(--text-${size})` }}>
              {t('ds.brandSampleAr')}
            </span>
            <span className={styles.typeLatin} style={{ fontSize: `var(--text-${size})` }}>
              {t('ds.brandSampleLatin')}
            </span>
          </div>
        ))}
      </div>

      <div className={styles.subhead}>{t('ds.brandSpacing')}</div>
      <div className={styles.spacing}>
        {SPACES.map((n) => (
          <div key={n} className={styles.spaceRow}>
            <code className={styles.spaceToken}>--space-{n}</code>
            <span className={styles.spaceBar} style={{ width: `var(--space-${n})` }} />
          </div>
        ))}
      </div>

      <div className={styles.subhead}>{t('ds.brandScroll')}</div>
      <BrandScroll label={t('ds.brandScroll')} />

      <div className={styles.subhead}>{t('ds.brandMark')}</div>
      <EmptyState
        title={APP_NAME}
        description={t('ds.emptyDesc')}
        mark={<BrandMark size={64} />}
      />
    </section>
  );
}
