// LandingScreen: the market home — explainer hero, owner strip, category
// tiles and the featured listings grid. Server component: every string
// comes from the catalogs, every record from props (real data or the
// honest empty state).
import Link from 'next/link';
import type { EquipmentType } from '@/domain/types/equipment-type';
import type { Listing } from '@/domain/types/listing';
import { translate } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { EmptyState } from '@/components/feedback';
import { ListingCard } from '../listing-card';
import styles from '../market.module.css';

export interface LandingScreenProps {
  locale: Locale;
  featured: Listing[];
  types: EquipmentType[];
}

export function LandingScreen({ locale, featured, types }: LandingScreenProps) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const prefix = locale === 'en' ? '/en' : '';
  const browseHref = `${prefix}/listings`;
  const listHref = `${prefix}/listings/new`;

  return (
    <>
      <section className={styles.hero}>
        <h1 className={styles.heroTitle}>{t('landing.heroTitle')}</h1>
        <p className={styles.heroSubtitle}>{t('tagline')}</p>
        <div className={styles.heroActions}>
          <Link className={styles.ctaLink} href={browseHref}>
            {t('landing.browseCta')}
          </Link>
          <Link className={styles.ctaLinkSecondary} href={listHref}>
            {t('landing.ownerCta')}
          </Link>
        </div>
      </section>

      <section className={styles.ownerStrip} aria-label={t('ownerStrip.title')}>
        <div>
          <h2 className={styles.ownerStripTitle}>{t('ownerStrip.title')}</h2>
          <p className={styles.ownerStripBody}>{t('ownerStrip.body')}</p>
        </div>
        <Link className={styles.ctaLink} href={listHref}>
          {t('ownerStrip.cta')}
        </Link>
      </section>

      <section className={styles.section} aria-labelledby="categories-title">
        <h2 id="categories-title" className={styles.sectionTitle}>
          {t('categories.title')}
        </h2>
        {types.length === 0 ? (
          <EmptyState
            title={t('categories.emptyTitle')}
            description={t('categories.emptyDesc')}
          />
        ) : (
          <div className={styles.catGrid}>
            {types.map((type) => {
              const name = locale === 'ar' ? type.nameAr : type.nameEn;
              const desc = locale === 'ar' ? type.descriptionAr : type.descriptionEn;
              return (
                <Link
                  key={type.id}
                  href={`${browseHref}?type=${encodeURIComponent(type.slug)}`}
                  className={styles.catTile}
                >
                  {type.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className={styles.catTilePhoto} src={type.photoUrl} alt="" />
                  ) : (
                    <div className={styles.catTilePhoto} aria-hidden="true" />
                  )}
                  <span className={styles.catTileName}>{name}</span>
                  <span className={styles.catTileDesc}>{desc}</span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className={styles.section} aria-labelledby="featured-title">
        <h2 id="featured-title" className={styles.sectionTitle}>
          {t('featured.title')}
        </h2>
        {featured.length === 0 ? (
          <EmptyState
            title={t('featured.emptyTitle')}
            description={t('featured.emptyDesc')}
            action={
              <Link className={styles.ctaLink} href={browseHref}>
                {t('featured.emptyAction')}
              </Link>
            }
          />
        ) : (
          <div className={styles.grid}>
            {featured.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                locale={locale}
                href={pathForLocale(`/listings/${listing.id}`, locale)}
                labels={{
                  perDay: t('listing.perDay'),
                  noPhoto: t('listing.noPhoto'),
                }}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
