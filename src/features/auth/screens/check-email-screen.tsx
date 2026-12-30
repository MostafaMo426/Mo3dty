// /auth/check-email screen: tells the visitor a confirmation link is on
// its way and offers the rate-limited resend form. Server component;
// the address comes from the query string the signup form set.
import type { Locale, MessageKey } from '@/lib/i18n';
import { translate } from '@/lib/i18n';
import { ResendForm, type ResendFormLabels } from '../components/resend-form';
import styles from '../auth.module.css';

export interface CheckEmailScreenProps {
  locale: Locale;
  email: string;
}

export function CheckEmailScreen({ locale, email }: CheckEmailScreenProps) {
  const t = (key: MessageKey) => translate(locale, key);
  const labels: ResendFormLabels = {
    email: t('auth.checkEmail.email'),
    submit: t('auth.checkEmail.resend'),
    submitting: t('auth.checkEmail.resending'),
    sent: t('auth.checkEmail.resent'),
    rateLimited: t('auth.checkEmail.rateLimited'),
    genericError: t('auth.checkEmail.genericError'),
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.sectionTitle}>{t('auth.checkEmail.title')}</h1>
      <p className={styles.intro}>
        {t('auth.checkEmail.body').replace('{email}', email)}
      </p>
      <ResendForm initialEmail={email} labels={labels} />
      <p className={styles.muted}>{t('auth.checkEmail.spamHint')}</p>
    </div>
  );
}
