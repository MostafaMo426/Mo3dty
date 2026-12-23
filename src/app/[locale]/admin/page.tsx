// /admin — the admin dashboard overview: record counts per section, each
// linking into its read surface. Admin data is per-request and never a
// static shell; every section has a real empty state.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { getAdminOverview } from '@/features/admin/admin-data';
import { AdminDashboardScreen } from '@/features/admin/screens/admin-dashboard-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function AdminPage({
  params,
}: PageProps<'/[locale]/admin'>) {
  const { locale } = await params;
  // Admin data is per-request — never a static shell.
  await connection();
  const overview = await getAdminOverview();
  return (
    <AdminDashboardScreen locale={isLocale(locale) ? locale : 'ar'} overview={overview} />
  );
}
