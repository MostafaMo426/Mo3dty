// /owner/bookings/[id] — one booking from the owner's side: machine,
// dates, client, money split, contract and payout records. A missing
// booking is a not-found inside the localized shell.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { loadOwnerBookingDetail } from '@/features/owner/owner-data';
import { BookingDetailScreen } from '@/features/owner/screens/booking-detail-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function OwnerBookingPage({
  params,
}: PageProps<'/[locale]/owner/bookings/[id]'>) {
  const { locale, id } = await params;
  // Booking data is per-user and per-request — never a static shell.
  await connection();
  const detail = await loadOwnerBookingDetail(id);
  if (!detail) notFound();
  return (
    <BookingDetailScreen locale={isLocale(locale) ? locale : 'ar'} detail={detail} />
  );
}
