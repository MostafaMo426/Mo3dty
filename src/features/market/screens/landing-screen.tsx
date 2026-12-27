// LandingScreen: the market home — explainer hero, owner strip, category
// tiles and the featured listings grid. Server component: every string
// comes from the catalogs, every record from props (real data or the
// honest empty state).
import Link from 'next/link';
import type { EquipmentType } from '@/domain/types/equipment-type';
import type { Listing } from '@/domain/types/listing';
import type { ApprovedOwner } from '@/domain/types/user';
import { translate } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import { pathForLocale } from '@/lib/locale';
import { Badge } from '@/components/badge';
import { EmptyState } from '@/components/feedback';
import { HelpButton } from '@/components/help-button';
import { ListingCard } from '../listing-card';
import { ScrollDigger } from '../components/digger/scroll-digger';
import styles from '../market.module.css';

export interface LandingScreenProps {
  locale: Locale;
  featured: Listing[];
  types: EquipmentType[];
  owners: ApprovedOwner[];
}

export function LandingScreen({ locale, featured, types, owners }: LandingScreenProps) {
  const t = (key: Parameters<typeof translate>[1]) => translate(locale, key);
  const prefix = locale === 'en' ? '/en' : '';
  const browseHref = `${prefix}/listings`;
  const ownerHref = `${prefix}/owner`;

  return (
    <>
      <section className={styles.hero}>
        {/* heroCopy wraps the text so the digger — in-content art below
            1216px, margin ornament above — always paints underneath it. */}
        <div className={styles.heroCopy}>
          <div className={styles.sectionHead}>
            <h1 className={styles.heroTitle}>{t('landing.heroTitle')}</h1>
            <HelpButton tour="first" label={t('help.firstVisit')} />
          </div>
          <p className={styles.heroSubtitle}>{t('landing.heroSubtitle')}</p>
          <ul className={styles.explainer}>
            <li>{t('landing.explainerWhat')}</li>
            <li>{t('landing.explainerOwners')}</li>
            <li>{t('landing.explainerRenters')}</li>
          </ul>
          {/* The tour's first step spotlights the actions — the whole hero
              is taller than the free area above the tour card on phones. */}
          <div className={styles.heroActions} data-tour="hero">
            <Link className={`${styles.ctaLink} lift-hover`} href={browseHref}>
              {t('landing.browseCta')}
            </Link>
            <Link
              className={`${styles.ctaLinkSecondary} lift-hover`}
              href={`${ownerHref}/listings/new`}
            >
              {t('landing.ownerCta')}
            </Link>
            <Link
              className={`${styles.ctaLinkSecondary} lift-hover`}
              href={`${browseHref}?tour=client`}
            >
              {t('tour.replayClient')}
            </Link>
          </div>
        </div>
        <ScrollDigger />
      </section>

      <section className={styles.ownerStrip} data-tour="owners" aria-label={t('ownerStrip.title')}>
        <div>
          <h2 className={styles.ownerStripTitle}>{t('ownerStrip.title')}</h2>
          <p className={styles.ownerStripBody}>{t('ownerStrip.body')}</p>
          {owners.length === 0 ? (
            <p className={styles.ownerStripEmpty}>{t('ownerStrip.empty')}</p>
          ) : (
            <ul className={styles.ownerStripOwners}>
              {owners.map((owner) => (
                <li key={owner.id} className={styles.ownerStripOwner}>
                  <span>{owner.name}</span>
                  {owner.isVerified ? (
                    <Badge tone="success">{t('listing.verified')}</Badge>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
        <Link className={`${styles.ctaLink} lift-hover`} href={ownerHref}>
          {t('ownerStrip.cta')}
        </Link>
      </section>

      <section className={styles.section} data-tour="categories" aria-labelledby="categories-title">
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
                  className={`${styles.catTile} lift-hover`}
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

      <section className={styles.section} data-tour="featured" aria-labelledby="featured-title">
        <h2 id="featured-title" className={styles.sectionTitle}>
          {t('featured.title')}
        </h2>
        {featured.length === 0 ? (
          <EmptyState
            title={t('featured.emptyTitle')}
            description={t('featured.emptyDesc')}
            action={
              <Link className={`${styles.ctaLink} lift-hover`} href={browseHref}>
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
