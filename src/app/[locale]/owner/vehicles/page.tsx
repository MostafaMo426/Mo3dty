// /owner/vehicles — the owner's vehicle registry: one row per vehicle
// with its licence number, expiry and verification state. Per-user data
// read per request; empty until the backend phase.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { getOwnerVehicles } from '@/features/owner/owner-data';
import { VehicleRegistryScreen } from '@/features/owner/screens/registry-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function OwnerVehiclesPage({
  params,
}: PageProps<'/[locale]/owner/vehicles'>) {
  const { locale } = await params;
  // Owner data is per-user and per-request — never a static shell.
  await connection();
  const vehicles = await getOwnerVehicles();
  return (
    <VehicleRegistryScreen
      locale={isLocale(locale) ? locale : 'ar'}
      vehicles={vehicles}
    />
  );
}
