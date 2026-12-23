// /signup — the renter account-type choice at signup: individual with
// one ID card, or company with a commercial register and the
// representative's ID card. The choice decides what the document step
// asks for. Per-request like every account screen.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { SignupKindScreen } from '@/features/verification/screens/signup-kind-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function SignupPage({
  params,
}: PageProps<'/[locale]/signup'>) {
  const { locale } = await params;
  // Account data is per-user and per-request — never a static shell.
  await connection();
  return <SignupKindScreen locale={isLocale(locale) ? locale : 'ar'} />;
}
