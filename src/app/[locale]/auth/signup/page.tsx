// /auth/signup — account creation: email, password, confirmation
// email. Per-request like every account screen; the final /signup
// route wiring lands with the auth screens task.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { SignupScreen } from '@/features/auth/screens/signup-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function AuthSignupPage({
  params,
}: PageProps<'/[locale]/auth/signup'>) {
  const { locale } = await params;
  await connection();
  return <SignupScreen locale={isLocale(locale) ? locale : 'ar'} />;
}
