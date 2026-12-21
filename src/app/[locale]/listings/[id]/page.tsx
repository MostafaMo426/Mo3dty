// /listings/[id] — one listing's detail screen. A missing or non-approved
// listing is a real not-found, never an empty shell.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { loadListingDetail } from '@/features/market/market-data';
import { ListingScreen } from '@/features/market/screens/listing-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function ListingPage({
  params,
}: PageProps<'/[locale]/listings/[id]'>) {
  const { locale, id } = await params;
  const listing = await loadListingDetail(id);
  if (!listing || listing.status !== 'approved') notFound();
  return (
    <ListingScreen locale={isLocale(locale) ? locale : 'ar'} listing={listing} />
  );
}
