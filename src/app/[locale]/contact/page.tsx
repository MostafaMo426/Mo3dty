// /contact — the Contact us page: direct channels and the message
// form. The form endpoint comes from NEXT_PUBLIC_CONTACT_FORM_ENDPOINT;
// unset, the form shows its honest unavailable state instead of
// pretending to send.
import type { Metadata } from 'next';
import { APP_NAME } from '@/lib/app-name';
import { isLocale } from '@/lib/locale';
import { ContactScreen } from '@/features/contact/screens/contact-screen';

export const metadata: Metadata = {
  title: APP_NAME,
};

export default async function ContactPage({
  params,
}: PageProps<'/[locale]/contact'>) {
  const { locale } = await params;
  const endpoint = process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT ?? null;
  return (
    <ContactScreen
      locale={isLocale(locale) ? locale : 'ar'}
      endpoint={endpoint || null}
    />
  );
}
