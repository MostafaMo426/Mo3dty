// /design-system — the living catalog of every shared component, kept as a
// real route for review in both themes and both directions. The gallery's
// demo direction starts from the route locale; its toggle still flips it.
import type { Metadata } from 'next';
import { APP_NAME } from '@/lib/app-name';
import { Gallery } from './gallery';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function DesignSystemPage({
  params,
}: PageProps<'/[locale]/design-system'>) {
  const { locale } = await params;
  return (
    <Gallery
      routeLocale={locale === 'en' ? 'en' : 'ar'}
      initialDirection={locale === 'en' ? 'ltr' : 'rtl'}
    />
  );
}
