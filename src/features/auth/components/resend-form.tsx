// Resend-confirmation form (client island) on the check-your-inbox
// screen: one email field and a button that POSTs to
// /api/auth/resend-confirmation. Disabled while in flight; shows the
// same confirmation whether or not the address exists, matching the
// endpoint's anti-enumeration answer.
'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/button';
import { Input } from '@/components/fields';
import { AUTH_FIELD_LIMITS } from '../auth-field-limits';
import styles from '../auth.module.css';

export interface ResendFormLabels {
  email: string;
  submit: string;
  submitting: string;
  sent: string;
  rateLimited: string;
  genericError: string;
}

interface ResendFormProps {
  /** The address the confirmation was sent to, prefilled. */
  initialEmail: string;
  labels: ResendFormLabels;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function ResendForm({ initialEmail, labels }: ResendFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus('sending');
    setError(null);
    try {
      const res = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.status === 429) {
        setError(labels.rateLimited);
        setStatus('error');
        return;
      }
      if (!res.ok) {
        setError(labels.genericError);
        setStatus('error');
        return;
      }
      setStatus('sent');
    } catch {
      setError(labels.genericError);
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return <p className={styles.notice}>{labels.sent}</p>;
  }

  const busy = status === 'sending';

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <Input
        label={labels.email}
        id="resend-email"
        name="email"
        type="email"
        autoComplete="email"
        maxLength={AUTH_FIELD_LIMITS.email}
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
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
