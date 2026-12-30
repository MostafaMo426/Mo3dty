// Server action behind the "Confirm my email" button on /auth/confirm.
// The emailed link is a GET and must never consume the token — mail
// scanners and link prefetchers open GETs — so consumption happens
// only here, on the explicit POST. On completion it redirects back to
// the same page with ?done=<status>, which renders the outcome without
// touching the token again: refreshing the success page stays success.
'use server';

import { redirect } from 'next/navigation';
import { isLocale } from '@/lib/locale';
import { confirmEmail } from '../confirm-email';

export async function confirmEmailAction(formData: FormData): Promise<void> {
  const token = String(formData.get('token') ?? '');
  const localeParam = String(formData.get('locale') ?? 'ar');
  const locale = isLocale(localeParam) ? localeParam : 'ar';
  const result = await confirmEmail(token);
  redirect(`/${locale}/auth/confirm?done=${result.status}`);
}
