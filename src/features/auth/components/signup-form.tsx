// Signup form (client island): name, email, password and confirmation.
// Posts JSON to /api/auth/signup; on success routes to the
// check-your-inbox screen carrying the address. The submit disables
// while in flight; the server is the only judge of the password
// policy — its issue reasons map to message keys, and passwords never
// reach the URL or any log.
'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/button';
import { Input } from '@/components/fields';
import type { Locale } from '@/lib/i18n';
import { AUTH_FIELD_LIMITS } from '../auth-field-limits';
import styles from '../auth.module.css';

export interface SignupFormLabels {
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  password: string;
  passwordHint: string;
  confirmPassword: string;
  submit: string;
  submitting: string;
  mismatch: string;
  emailTaken: string;
  genericError: string;
  passwordTooShort: string;
  passwordTooLong: string;
  passwordNoLetter: string;
  passwordNoDigit: string;
}

interface SignupFormProps {
  locale: Locale;
  labels: SignupFormLabels;
}

type Status = 'idle' | 'sending' | 'error';

// Server password-policy reason codes → the label carrying that
// message in the page's language.
const PASSWORD_ERROR_LABELS: Record<string, keyof SignupFormLabels> = {
  tooShort: 'passwordTooShort',
  tooLong: 'passwordTooLong',
  noLetter: 'passwordNoLetter',
  noDigit: 'passwordNoDigit',
};

export function SignupForm({ locale, labels }: SignupFormProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError(labels.mismatch);
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, email, password, locale }),
      });
      if (res.status === 409) {
        setError(labels.emailTaken);
        setStatus('error');
        return;
      }
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          error?: { code?: string; issues?: { reason?: string }[] };
        } | null;
        const reason = body?.error?.issues?.[0]?.reason;
        const labelKey = reason ? PASSWORD_ERROR_LABELS[reason] : undefined;
        setError(labelKey ? labels[labelKey] : labels.genericError);
        setStatus('error');
        return;
      }
      router.push(
        `/${locale}/auth/check-email?email=${encodeURIComponent(email.trim())}`,
      );
    } catch {
      setError(labels.genericError);
      setStatus('error');
    }
  }

  const busy = status === 'sending';

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <Input
        label={labels.name}
        id="signup-name"
        name="name"
        autoComplete="name"
        maxLength={AUTH_FIELD_LIMITS.name}
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Input
        label={labels.email}
        id="signup-email"
        name="email"
        type="email"
        autoComplete="email"
        maxLength={AUTH_FIELD_LIMITS.email}
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Input
        label={labels.password}
        id="signup-password"
        name="password"
        type="password"
        autoComplete="new-password"
        maxLength={AUTH_FIELD_LIMITS.password}
        required
        hint={labels.passwordHint}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <Input
        label={labels.confirmPassword}
        id="signup-confirm"
        name="confirm-password"
        type="password"
        autoComplete="new-password"
        maxLength={AUTH_FIELD_LIMITS.password}
        required
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />
      {error ? (
        <p className={styles.noticeError} role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={busy}>
        {busy ? labels.submitting : labels.submit}
      </Button>
    </form>
  );
}
