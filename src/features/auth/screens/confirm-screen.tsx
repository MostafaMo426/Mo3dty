// /auth/confirm screen: consumes the emailed token server-side and
// renders the outcome — confirmed, expired, used or invalid — each
// with the next step the message catalog prescribes. Server component;
// the token arrives in the query string and never touches the client.
import type { Locale, MessageKey } from '@/lib/i18n';
import { translate } from '@/lib/i18n';
import { confirmEmail, type ConfirmEmailResult } from '../confirm-email';
import styles from '../auth.module.css';

export interface ConfirmScreenProps {
  locale: Locale;
  token: string;
}

export async function ConfirmScreen({ locale, token }: ConfirmScreenProps) {
  const t = (key: MessageKey) => translate(locale, key);
  const result: ConfirmEmailResult = token
    ? await confirmEmail(token)
    : { status: 'invalid' };

  const titleKey: Record<ConfirmEmailResult['status'], MessageKey> = {
    confirmed: 'auth.confirm.confirmedTitle',
    expired: 'auth.confirm.expiredTitle',
    used: 'auth.confirm.usedTitle',
    invalid: 'auth.confirm.invalidTitle',
  };
  const bodyKey: Record<ConfirmEmailResult['status'], MessageKey> = {
    confirmed: 'auth.confirm.confirmedBody',
    expired: 'auth.confirm.expiredBody',
    used: 'auth.confirm.usedBody',
    invalid: 'auth.confirm.invalidBody',
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.sectionTitle}>{t(titleKey[result.status])}</h1>
      <p className={styles.intro}>{t(bodyKey[result.status])}</p>
      {result.status === 'confirmed' ? (
        <p className={styles.muted}>{t('auth.confirm.nextStep')}</p>
      ) : null}
    </div>
  );
}
