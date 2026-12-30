// /auth/check-email — "confirm your address" state with the
// rate-limited resend form. Reads the address from the query string
// the signup form set; per-request like every account screen.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { CheckEmailScreen } from '@/features/auth/screens/check-email-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function CheckEmailPage({
  params,
  searchParams,
}: PageProps<'/[locale]/auth/check-email'>) {
  const { locale } = await params;
  const { email } = await searchParams;
  await connection();
  return (
    <CheckEmailScreen
      locale={isLocale(locale) ? locale : 'ar'}
      email={typeof email === 'string' ? email : ''}
    />
  );
}
