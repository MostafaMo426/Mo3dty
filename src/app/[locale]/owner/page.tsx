// /owner — the owner dashboard: earnings, my listings with their review
// status, and bookings on my machines. All reads go through the owner
// feature's data seam; empty sections render real empty states.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { getOwnerDashboardData } from '@/features/owner/owner-data';
import { DashboardScreen } from '@/features/owner/screens/dashboard-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function OwnerPage({
  params,
}: PageProps<'/[locale]/owner'>) {
  const { locale } = await params;
  // Owner data is per-user and per-request — never a static shell.
  await connection();
  const data = await getOwnerDashboardData();
  return (
    <DashboardScreen locale={isLocale(locale) ? locale : 'ar'} data={data} />
  );
}
