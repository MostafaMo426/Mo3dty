// /listings/[id]/book — the client booking wizard for one listing. A
// missing or non-public listing is a real not-found; the quote itself is
// fetched per request through the booking feature's server action.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { loadBookableListing } from '@/features/booking/booking-data';
import { BookFlowScreen } from '@/features/booking/screens/book-flow-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function BookPage({
  params,
}: PageProps<'/[locale]/listings/[id]/book'>) {
  await connection();
  const { locale, id } = await params;
  const listing = await loadBookableListing(id);
  if (!listing) notFound();
  return (
    <BookFlowScreen locale={isLocale(locale) ? locale : 'ar'} listing={listing} />
  );
}
