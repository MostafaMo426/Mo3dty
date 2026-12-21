// /design-system/breakpoints: the same component set rendered inside
// scaled iframes at 320, 768, 1280 and 3840, side by side, in both
// directions. Each frame loads the real /design-system/sample route so
// the header, nav collapse and table card mode all show for real.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { translate } from '@/lib/i18n';
import { isLocale } from '@/lib/locale';
import { BreakpointFrames } from './breakpoint-frames';

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/design-system/breakpoints'>): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { title: translate(locale, 'ds.breakpoints') };
}

export default async function BreakpointsPage({
  params,
}: PageProps<'/[locale]/design-system/breakpoints'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <BreakpointFrames initialDirection={locale === 'en' ? 'ltr' : 'rtl'} />
  );
}
