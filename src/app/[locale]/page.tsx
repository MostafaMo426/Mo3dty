// Landing: the market home — explainer, owner strip, categories and the
// featured grid, plus the first-visit guided tour over those real
// sections. Replaces the branding splash now that real screens exist.
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { translate } from '@/lib/i18n';
import type { MessageKey } from '@/lib/i18n';
import { getLandingData } from '@/features/market/market-data';
import { LandingScreen } from '@/features/market/screens/landing-screen';
import { FirstVisitTour } from '@/components/first-visit-tour';
import { FirstVisitIntro } from '@/features/market/components/intro/first-visit-intro';
import { ScrollDigger } from '@/features/market/components/digger/scroll-digger';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function HomePage({
  params,
}: PageProps<'/[locale]'>) {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : 'ar';
  const { featured, types, owners } = await getLandingData();
  const t = (key: MessageKey) => translate(loc, key);

  return (
    <>
      <LandingScreen locale={loc} featured={featured} types={types} owners={owners} />
      <FirstVisitIntro
        wordmark={loc === 'ar' ? 'ar' : 'latin'}
        subtitle={t('tagline')}
        cta={t('landing.browseCta')}
      />
      <ScrollDigger />
      <Suspense fallback={null}>
        <FirstVisitTour
          steps={[
            {
              title: t('tour.first.s1.title'),
              body: t('tour.first.s1.body'),
              target: 'hero',
            },
            {
              title: t('tour.first.s2.title'),
              body: t('tour.first.s2.body'),
              target: 'categories',
            },
            {
              title: t('tour.first.s3.title'),
              body: t('tour.first.s3.body'),
              target: 'featured',
            },
            {
              title: t('tour.first.s4.title'),
              body: t('tour.first.s4.body'),
            },
            {
              title: t('tour.first.s5.title'),
              body: t('tour.first.s5.body'),
              target: 'owners',
            },
          ]}
          labels={{
            skip: t('tour.skip'),
            back: t('tour.back'),
            next: t('tour.next'),
            done: t('tour.done'),
          }}
        />
      </Suspense>
    </>
  );
}
