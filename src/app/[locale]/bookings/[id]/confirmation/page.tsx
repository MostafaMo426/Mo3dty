// /bookings/[id]/confirmation — the receipt after a successful booking.
// Reads the stored booking per request; a missing booking is not-found.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { loadClientBookingDetail } from '@/features/booking/booking-data';
import { ConfirmationScreen } from '@/features/booking/screens/confirmation-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function BookingConfirmationPage({
  params,
}: PageProps<'/[locale]/bookings/[id]/confirmation'>) {
  await connection();
  const { locale, id } = await params;
  const detail = await loadClientBookingDetail(id);
  if (!detail) notFound();
  return (
    <ConfirmationScreen locale={isLocale(locale) ? locale : 'ar'} detail={detail} />
  );
}
