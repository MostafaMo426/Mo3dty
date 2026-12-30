// ContactForm: the message form on /contact. Validates the four
// required fields with the shared domain rule, shows inline errors in
// the page's language, and POSTs JSON to the Formspree endpoint from
// NEXT_PUBLIC_CONTACT_FORM_ENDPOINT. When the endpoint is not
// configured the form does not pretend to send: the submit stays
// disabled and the page shows the email fallback instead. A hidden
// honeypot field makes bot submissions silently ignored.
'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/button';
import { Input, TextArea } from '@/components/fields';
import {
  buildContactPayload,
  CONTACT_FIELD_LIMITS,
  isHoneypotFilled,
  validateContactMessage,
  type ContactFieldKey,
  type ContactIssue,
} from '@/domain/rules/contact-message';
import styles from '../contact.module.css';

export interface ContactFormLabels {
  name: string;
  email: string;
  subject: string;
  message: string;
  submit: string;
  submitting: string;
  success: string;
  error: string;
  unavailable: string;
  required: string;
  invalidEmail: string;
  tooLong: string;
  honeypot: string;
}

interface ContactFormProps {
  /** The Formspree endpoint, or null when not configured. */
  endpoint: string | null;
  /** Fallback address shown when sending is unavailable or fails. */
  email: string;
  labels: ContactFormLabels;
}

type Status = 'idle' | 'sending' | 'success' | 'error';

const EMPTY = { name: '', email: '', subject: '', message: '', honeypot: '' };

function issueText(issue: ContactIssue, labels: ContactFormLabels): string {
  if (issue.code === 'invalidEmail') return labels.invalidEmail;
  if (issue.code === 'tooLong') return labels.tooLong;
  return labels.required;
}

export function ContactForm({ endpoint, email, labels }: ContactFormProps) {
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<ContactFieldKey, string>>>({});
  const [status, setStatus] = useState<Status>('idle');

  const set = (key: keyof typeof EMPTY) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!(key in e)) return e;
      const next = { ...e };
      delete next[key as ContactFieldKey];
      return next;
    });
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Bots fill the honeypot; a real visitor never does — ignore them.
    if (isHoneypotFilled(fields) || !endpoint || status === 'sending') return;

    const issues = validateContactMessage(fields);
    const next: Partial<Record<ContactFieldKey, string>> = {};
    for (const issue of issues) next[issue.field] = issueText(issue, labels);
    setErrors(next);
    if (issues.length > 0) return;

    setStatus('sending');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(buildContactPayload(fields)),
      });
      if (!res.ok) throw new Error(`contact form ${res.status}`);
      setFields(EMPTY);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  const unavailable = !endpoint;

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {unavailable ? (
        <p className={styles.notice} role="status">
          {labels.unavailable}{' '}
          <a href={`mailto:${email}`}>{email}</a>
        </p>
      ) : null}
      {status === 'success' ? (
        <p className={`${styles.notice} ${styles.noticeSuccess}`} role="status">
          {labels.success}
        </p>
      ) : null}
      {status === 'error' ? (
        <p className={`${styles.notice} ${styles.noticeError}`} role="alert">
          {labels.error}{' '}
          <a href={`mailto:${email}`}>{email}</a>
        </p>
      ) : null}

      <Input
        name="name"
        label={labels.name}
        value={fields.name}
        onChange={(e) => set('name')(e.target.value)}
        error={errors.name}
        autoComplete="name"
        maxLength={CONTACT_FIELD_LIMITS.name}
        required
      />
      <Input
        name="email"
        type="email"
        label={labels.email}
        value={fields.email}
        onChange={(e) => set('email')(e.target.value)}
        error={errors.email}
        autoComplete="email"
        maxLength={CONTACT_FIELD_LIMITS.email}
        required
      />
      <Input
        name="subject"
        label={labels.subject}
        value={fields.subject}
        onChange={(e) => set('subject')(e.target.value)}
        error={errors.subject}
        maxLength={CONTACT_FIELD_LIMITS.subject}
        required
      />
      <TextArea
        name="message"
        label={labels.message}
        value={fields.message}
        onChange={(e) => set('message')(e.target.value)}
        error={errors.message}
        maxLength={CONTACT_FIELD_LIMITS.message}
        rows={5}
        required
      />

      {/* Honeypot: invisible to people, tempting to bots. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="contact-website">{labels.honeypot}</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={fields.honeypot}
          onChange={(e) => set('honeypot')(e.target.value)}
        />
      </div>

      <div>
        <Button type="submit" loading={status === 'sending'} disabled={unavailable}>
          {status === 'sending' ? labels.submitting : labels.submit}
        </Button>
      </div>
    </form>
  );
}
