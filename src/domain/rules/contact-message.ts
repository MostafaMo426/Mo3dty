// Domain rule: what a contact-form message must contain before it can
// be sent. One validator shared by the form's live check so the browser
// never disagrees with itself about a missing field or a broken email.
// Pure functions only — no React, no network.

/** Everything the form collects, raw strings straight from the inputs. */
export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Honeypot: a real visitor never fills it; bots do. */
  honeypot?: string;
}

/** Stable field keys the UI maps to catalog messages. */
export type ContactFieldKey = 'name' | 'email' | 'subject' | 'message';

export type ContactIssueCode = 'required' | 'invalidEmail' | 'tooLong';

/** Maximum length of each field, in characters — mirrored by maxLength
 *  on the inputs so the browser stops oversized text before it is sent. */
export const CONTACT_FIELD_LIMITS = {
  name: 120,
  email: 254,
  subject: 200,
  message: 5000,
} as const;

export interface ContactIssue {
  field: ContactFieldKey;
  code: ContactIssueCode;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isFilled(value: string): boolean {
  return value.trim().length > 0;
}

/**
 * List every reason the message cannot be sent, in field order.
 * Returns an empty array when the message is complete and valid.
 */
export function validateContactMessage(
  input: ContactMessageInput,
): ContactIssue[] {
  const issues: ContactIssue[] = [];
  const over = (field: ContactFieldKey) =>
    input[field].trim().length > CONTACT_FIELD_LIMITS[field];
  if (!isFilled(input.name)) {
    issues.push({ field: 'name', code: 'required' });
  } else if (over('name')) {
    issues.push({ field: 'name', code: 'tooLong' });
  }
  if (!isFilled(input.email)) {
    issues.push({ field: 'email', code: 'required' });
  } else if (!EMAIL_PATTERN.test(input.email.trim())) {
    issues.push({ field: 'email', code: 'invalidEmail' });
  } else if (over('email')) {
    issues.push({ field: 'email', code: 'tooLong' });
  }
  if (!isFilled(input.subject)) {
    issues.push({ field: 'subject', code: 'required' });
  } else if (over('subject')) {
    issues.push({ field: 'subject', code: 'tooLong' });
  }
  if (!isFilled(input.message)) {
    issues.push({ field: 'message', code: 'required' });
  } else if (over('message')) {
    issues.push({ field: 'message', code: 'tooLong' });
  }
  return issues;
}

/** True when a bot filled the honeypot — the submission is ignored. */
export function isHoneypotFilled(input: ContactMessageInput): boolean {
  return isFilled(input.honeypot ?? '');
}

/**
 * The JSON body posted to the form endpoint: the four visitor fields
 * plus _replyto so the provider can answer the visitor directly.
 */
export function buildContactPayload(
  input: ContactMessageInput,
): Record<string, string> {
  return {
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    _replyto: input.email.trim(),
  };
}
