// /admin/[section] — one admin read surface per section: users, listings,
// bookings, money, contracts, audit log, demand analysis and settings.
// An unknown section is a real not-found; every read goes through the
// admin feature's data seam per request.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import type { Locale } from '@/lib/i18n';
import {
  ADMIN_SECTIONS,
  loadAdminSection,
  type AdminSection,
} from '@/features/admin/admin-data';
import { AdminUsersScreen } from '@/features/admin/screens/admin-users-screen';
import { AdminListingsScreen } from '@/features/admin/screens/admin-listings-screen';
import { AdminBookingsScreen } from '@/features/admin/screens/admin-bookings-screen';
import { AdminMoneyScreen } from '@/features/admin/screens/admin-money-screen';
import { AdminContractsScreen } from '@/features/admin/screens/admin-contracts-screen';
import { AdminAuditScreen } from '@/features/admin/screens/admin-audit-screen';
import { AdminDemandScreen } from '@/features/admin/screens/admin-demand-screen';
import { AdminSettingsScreen } from '@/features/admin/screens/admin-settings-screen';
import { AdminVerificationScreen } from '@/features/admin/screens/admin-verification-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

function isAdminSection(value: string): value is AdminSection {
  return (ADMIN_SECTIONS as string[]).includes(value);
}

export default async function AdminSectionPage({
  params,
}: PageProps<'/[locale]/admin/[section]'>) {
  await connection();
  const { locale, section } = await params;
  if (!isAdminSection(section)) notFound();
  const loc: Locale = isLocale(locale) ? locale : 'ar';
  const data = await loadAdminSection(section);

  switch (section) {
    case 'users':
      return <AdminUsersScreen locale={loc} rows={data.users} />;
    case 'listings':
      return <AdminListingsScreen locale={loc} rows={data.listings} />;
    case 'bookings':
      return <AdminBookingsScreen locale={loc} rows={data.bookings} />;
    case 'money':
      return <AdminMoneyScreen locale={loc} money={data.money} />;
    case 'contracts':
      return <AdminContractsScreen locale={loc} rows={data.contracts} />;
    case 'audit':
      return <AdminAuditScreen locale={loc} rows={data.audit} />;
    case 'demand':
      return <AdminDemandScreen locale={loc} rows={data.demand} />;
    case 'settings':
      return <AdminSettingsScreen locale={loc} settings={data.settings} />;
    case 'verification':
      return <AdminVerificationScreen locale={loc} rows={data.verification} />;
  }
}
