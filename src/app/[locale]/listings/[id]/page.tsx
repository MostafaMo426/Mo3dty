// /listings/[id] — one listing's detail screen. A missing or non-approved
// listing is a real not-found, never an empty shell.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { loadListingDetail } from '@/features/market/market-data';
import { ListingScreen } from '@/features/market/screens/listing-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

// Listing pages read live data per request — never a static shell, and a
// missing listing must answer a real 404 status, not a streamed 200.
// `connection()` is the cacheComponents replacement for force-dynamic.
export default async function ListingPage({
  params,
}: PageProps<'/[locale]/listings/[id]'>) {
  await connection();
  const { locale, id } = await params;
  const listing = await loadListingDetail(id);
  if (!listing || listing.status !== 'approved') notFound();
  return (
    <ListingScreen locale={isLocale(locale) ? locale : 'ar'} listing={listing} />
  );
}
