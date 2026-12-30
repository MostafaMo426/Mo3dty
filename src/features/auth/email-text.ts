// The confirmation email: subject and plain-text body built from the
// message catalogs in the account's locale, carrying the single-use
// link. The app name always comes from the one constant.
import { APP_NAME } from '@/lib/app-name';
import { translate, type Locale, type MessageKey } from '@/lib/i18n';

export interface AuthEmail {
  subject: string;
  text: string;
}

function t(locale: Locale, key: MessageKey): string {
  return translate(locale, key);
}

export function buildAccountExistsEmail(input: {
  locale: Locale;
  name: string;
}): AuthEmail {
  const { locale, name } = input;
  return {
    subject: t(locale, 'auth.email.existsSubject').replace('{app}', APP_NAME),
    text: [
      t(locale, 'auth.email.existsGreeting').replace('{name}', name),
      '',
      t(locale, 'auth.email.existsBody').replace('{app}', APP_NAME),
      '',
      t(locale, 'auth.email.existsIgnore'),
    ].join('\n'),
  };
}

export function buildConfirmationEmail(input: {
  locale: Locale;
  name: string;
  confirmUrl: string;
}): AuthEmail {
  const { locale, name, confirmUrl } = input;
  return {
    subject: t(locale, 'auth.email.confirmSubject').replace('{app}', APP_NAME),
    text: [
      t(locale, 'auth.email.confirmGreeting').replace('{name}', name),
      '',
      t(locale, 'auth.email.confirmBody').replace('{app}', APP_NAME),
      '',
      confirmUrl,
      '',
      t(locale, 'auth.email.confirmExpiry'),
      t(locale, 'auth.email.confirmIgnore'),
    ].join('\n'),
  };
}
