// /auth/confirm screen: a GET renders only a "Confirm my email" button
// carrying the token — the token is consumed by the server action on
// submit, never during render, so mail scanners and prefetchers cannot
// burn the single-use link. When the action redirects back with
// ?done=<status> the outcome (confirmed / expired / used / invalid) is
// rendered directly; each message says what to do next.
import type { Locale, MessageKey } from '@/lib/i18n';
import { translate } from '@/lib/i18n';
import { Button } from '@/components/button';
import { confirmEmailAction } from '../actions/confirm-email';
import type { ConfirmEmailResult } from '../confirm-email';
import styles from '../auth.module.css';

export type ConfirmStatus = ConfirmEmailResult['status'];

const STATUSES: readonly ConfirmStatus[] = [
  'confirmed',
  'expired',
  'used',
  'invalid',
];

export function isConfirmStatus(value: string): value is ConfirmStatus {
  return (STATUSES as readonly string[]).includes(value);
}

export interface ConfirmScreenProps {
  locale: Locale;
  /** Raw token from the emailed link; empty when absent. */
  token: string;
  /** Outcome the action redirected back with, if any. */
  done?: string;
}

const TITLE_KEYS: Record<ConfirmStatus, MessageKey> = {
  confirmed: 'auth.confirm.confirmedTitle',
  expired: 'auth.confirm.expiredTitle',
  used: 'auth.confirm.usedTitle',
  invalid: 'auth.confirm.invalidTitle',
};

const BODY_KEYS: Record<ConfirmStatus, MessageKey> = {
  confirmed: 'auth.confirm.confirmedBody',
  expired: 'auth.confirm.expiredBody',
  used: 'auth.confirm.usedBody',
  invalid: 'auth.confirm.invalidBody',
};

export function ConfirmScreen({ locale, token, done }: ConfirmScreenProps) {
  const t = (key: MessageKey) => translate(locale, key);

  if (done && isConfirmStatus(done)) {
    return (
      <div className={styles.page}>
        <h1 className={styles.sectionTitle}>{t(TITLE_KEYS[done])}</h1>
        <p className={styles.intro}>{t(BODY_KEYS[done])}</p>
        {done === 'confirmed' ? (
          <p className={styles.muted}>{t('auth.confirm.nextStep')}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.sectionTitle}>{t('auth.confirm.pendingTitle')}</h1>
      <p className={styles.intro}>{t('auth.confirm.pendingBody')}</p>
      <form action={confirmEmailAction}>
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="locale" value={locale} />
        <Button type="submit">{t('auth.confirm.submit')}</Button>
      </form>
    </div>
  );
}
