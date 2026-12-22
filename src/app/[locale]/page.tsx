// Landing: the market home — explainer, owner strip, categories and the
// featured grid. Replaces the branding splash now that real screens exist.
import type { Metadata } from 'next';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { getLandingData } from '@/features/market/market-data';
import { LandingScreen } from '@/features/market/screens/landing-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function HomePage({
  params,
}: PageProps<'/[locale]'>) {
  const { locale } = await params;
  const { featured, types } = await getLandingData();
  return (
    <LandingScreen
      locale={isLocale(locale) ? locale : 'ar'}
      featured={featured}
      types={types}
    />
  );
}
