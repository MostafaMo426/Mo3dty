// /auth/signup screen: the account creation form. Server component —
// resolves the locale's strings and hands them to the client island.
import type { Locale, MessageKey } from '@/lib/i18n';
import { translate } from '@/lib/i18n';
import { SignupForm, type SignupFormLabels } from '../components/signup-form';
import styles from '../auth.module.css';

export interface SignupScreenProps {
  locale: Locale;
}

export function SignupScreen({ locale }: SignupScreenProps) {
  const t = (key: MessageKey) => translate(locale, key);
  const labels: SignupFormLabels = {
    name: t('auth.signup.name'),
    namePlaceholder: t('auth.signup.namePlaceholder'),
    email: t('auth.signup.email'),
    emailPlaceholder: t('auth.signup.emailPlaceholder'),
    password: t('auth.signup.password'),
    passwordHint: t('auth.signup.passwordHint'),
    confirmPassword: t('auth.signup.confirmPassword'),
    submit: t('auth.signup.submit'),
    submitting: t('auth.signup.submitting'),
    mismatch: t('auth.signup.mismatch'),
    emailTaken: t('auth.signup.emailTaken'),
    genericError: t('auth.signup.genericError'),
    passwordTooShort: t('auth.password.tooShort'),
    passwordTooLong: t('auth.password.tooLong'),
    passwordNoLetter: t('auth.password.noLetter'),
    passwordNoDigit: t('auth.password.noDigit'),
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.sectionTitle}>{t('auth.signup.title')}</h1>
      <p className={styles.intro}>{t('auth.signup.subtitle')}</p>
      <SignupForm locale={locale} labels={labels} />
    </div>
  );
}
