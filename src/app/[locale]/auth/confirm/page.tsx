// /auth/confirm — consumes the emailed single-use token server-side
// and renders confirmed / expired / used / invalid. The token arrives
// in the query string and is hashed before any lookup; it is never
// rendered back to the page.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { ConfirmScreen } from '@/features/auth/screens/confirm-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function ConfirmPage({
  params,
  searchParams,
}: PageProps<'/[locale]/auth/confirm'>) {
  const { locale } = await params;
  const { token, done } = await searchParams;
  await connection();
  return (
    <ConfirmScreen
      locale={isLocale(locale) ? locale : 'ar'}
      token={typeof token === 'string' ? token : ''}
      done={typeof done === 'string' ? done : undefined}
    />
  );
}
