// Auth email issuing: confirmation links and the "you already have an
// account" note. A provider failure never fails the request but always
// leaves an audit entry and an error log, so a bad Resend key is
// visible in operations instead of silently eating signup mail.
import { hashAuthToken, generateAuthToken } from '@/lib/auth-token';
import { serverEnv } from '@/lib/env';
import type { Locale } from '@/lib/i18n';
import { createAuthToken } from '@/data/auth-tokens';
import { recordAuditEvent } from '@/data/audit';
import { sendMail, type MailResult } from '@/data/mail';
import { buildAccountExistsEmail, buildConfirmationEmail } from './email-text';

/** Confirmation links live 24 hours — long enough for a real inbox,
 *  short enough that a leaked link goes stale quickly. */
export const CONFIRM_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

/** Send one auth email; a provider failure is audited and logged. */
async function sendAuthMail(input: {
  userId: string;
  email: string;
  subject: string;
  text: string;
  kind: 'confirmation' | 'account_exists';
  requestId?: string | null;
}): Promise<void> {
  const result: MailResult = await sendMail({
    to: input.email,
    subject: input.subject,
    text: input.text,
  });
  if (!result.delivered) {
    console.error(
      `[auth] mail failed kind=${input.kind} to=${input.email} reason=${result.reason}`,
    );
    await recordAuditEvent({
      actorId: input.userId,
      action: 'auth.mail_failed',
      entityType: 'user',
      entityId: input.userId,
      after: { kind: input.kind, reason: result.reason },
      requestId: input.requestId,
    });
  }
}

/** Create a fresh single-use confirmation token and email its link. */
export async function issueConfirmation(input: {
  userId: string;
  email: string;
  name: string;
  locale: Locale;
  ipAddress?: string | null;
  requestId?: string | null;
}): Promise<void> {
  const token = generateAuthToken();
  const expiresAt = new Date(Date.now() + CONFIRM_TOKEN_TTL_MS);
  await createAuthToken({
    userId: input.userId,
    purpose: 'email_confirm',
    tokenHash: hashAuthToken(token),
    expiresAt,
    ipAddress: input.ipAddress,
  });
  const env = serverEnv();
  const confirmUrl = `${env.appUrl}/${input.locale}/auth/confirm?token=${encodeURIComponent(token)}`;
  const mail = buildConfirmationEmail({
    locale: input.locale,
    name: input.name,
    confirmUrl,
  });
  await sendAuthMail({
    userId: input.userId,
    email: input.email,
    subject: mail.subject,
    text: mail.text,
    kind: 'confirmation',
    requestId: input.requestId,
  });
}

/** Tell the address owner they already have an account — sent instead
 *  of a confirmation link when signup hits a verified duplicate. */
export async function sendAccountExistsNote(input: {
  userId: string;
  email: string;
  name: string;
  locale: Locale;
  requestId?: string | null;
}): Promise<void> {
  const mail = buildAccountExistsEmail({ locale: input.locale, name: input.name });
  await sendAuthMail({
    userId: input.userId,
    email: input.email,
    subject: mail.subject,
    text: mail.text,
    kind: 'account_exists',
    requestId: input.requestId,
  });
}
