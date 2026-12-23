// /bookings/[id] — the client's booking detail: machine, window, money
// breakdown, contract, payment and the cancel flow. Per-request data —
// never a static shell. A missing booking is a localized not-found.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import {
  loadCancellationTerms,
  loadClientBookingDetail,
} from '@/features/booking/booking-data';
import { BookingDetailScreen } from '@/features/booking/screens/booking-detail-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function ClientBookingPage({
  params,
}: PageProps<'/[locale]/bookings/[id]'>) {
  await connection();
  const { locale, id } = await params;
  const [detail, terms] = await Promise.all([
    loadClientBookingDetail(id),
    loadCancellationTerms(),
  ]);
  if (!detail) notFound();
  return (
    <BookingDetailScreen
      locale={isLocale(locale) ? locale : 'ar'}
      detail={detail}
      terms={terms}
    />
  );
}
