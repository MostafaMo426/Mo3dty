// /verify — the renter document step: one row per required document with
// its file, number, expiry and state, plus what is still missing. The
// verification wall's CTA lands here. Per-request like every account
// screen.
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { getDocumentStepData } from '@/features/verification/verification-data';
import { DocumentStepScreen } from '@/features/verification/screens/document-step-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function VerifyPage({
  params,
}: PageProps<'/[locale]/verify'>) {
  const { locale } = await params;
  // Verification data is per-user and per-request — never a static shell.
  await connection();
  const data = await getDocumentStepData();
  return (
    <DocumentStepScreen locale={isLocale(locale) ? locale : 'ar'} data={data} />
  );
}
