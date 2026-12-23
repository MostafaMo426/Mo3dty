// /owner/listings/new — the listing form: catalog type, spec fields,
// six photo slots, day/hour prices, blocked dates, draft or submit.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { getListingFormData } from '@/features/owner/owner-data';
import { ListingFormScreen } from '@/features/owner/screens/listing-form-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function NewListingPage({
  params,
}: PageProps<'/[locale]/owner/listings/new'>) {
  const { locale } = await params;
  // Owner data is per-user and per-request — never a static shell.
  await connection();
  const { types } = await getListingFormData();
  return (
    <ListingFormScreen locale={isLocale(locale) ? locale : 'ar'} types={types} />
  );
}
