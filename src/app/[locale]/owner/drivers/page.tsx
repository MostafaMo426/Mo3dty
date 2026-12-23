// /owner/drivers — the owner's driver registry: one row per driver with
// licence number, expiry and verification state. Per-user data read per
// request; empty until the backend phase.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { getOwnerDrivers } from '@/features/owner/owner-data';
import { DriverRegistryScreen } from '@/features/owner/screens/registry-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function OwnerDriversPage({
  params,
}: PageProps<'/[locale]/owner/drivers'>) {
  const { locale } = await params;
  // Owner data is per-user and per-request — never a static shell.
  await connection();
  const drivers = await getOwnerDrivers();
  return (
    <DriverRegistryScreen
      locale={isLocale(locale) ? locale : 'ar'}
      drivers={drivers}
    />
  );
}
