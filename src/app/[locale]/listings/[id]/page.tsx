// /listings/[id] — one listing's detail screen. A missing or non-approved
// listing is a real not-found, never an empty shell. The 404 status itself
// is decided in src/proxy.ts before rendering — under cacheComponents a
// notFound() here can only stream inside an already-committed 200 shell,
// so this check remains as the safety net for the render path (for
// example a listing removed between the proxy check and the render).
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { isListingPublic } from '@/domain/rules/listing-visibility';
import { loadListingDetail } from '@/features/market/market-data';
import { ListingScreen } from '@/features/market/screens/listing-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

// Listing pages read live data per request — never a static shell.
// `connection()` is the cacheComponents replacement for force-dynamic.
export default async function ListingPage({
  params,
}: PageProps<'/[locale]/listings/[id]'>) {
  await connection();
  const { locale, id } = await params;
  const listing = await loadListingDetail(id);
  if (!listing || !isListingPublic(listing)) notFound();
  return (
    <ListingScreen locale={isLocale(locale) ? locale : 'ar'} listing={listing} />
  );
}
