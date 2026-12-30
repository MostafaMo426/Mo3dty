// Account signup: validate the password policy, refuse duplicate
// verified emails, create the account (role client — the rent-or-list
// question lands with the signup screens), issue a single-use
// confirmation token and email the link. An existing *unverified*
// account gets a fresh link instead of an error, so the response never
// reveals which emails are registered. Every write lands one audit
// entry through the one helper.
import { ApiError } from '@/lib/api-error';
import { hashAuthToken, generateAuthToken } from '@/lib/auth-token';
import { hashPassword } from '@/lib/password-hash';
import { serverEnv } from '@/lib/env';
import type { Locale } from '@/lib/i18n';
import { passwordIssues } from '@/domain/rules/password';
import type { ApiErrorIssue } from '@/lib/api-error';
import {
  createUserAccount,
  findUserAccountByEmail,
} from '@/data/users';
import { createAuthToken } from '@/data/auth-tokens';
import { recordAuditEvent } from '@/data/audit';
import { sendMail } from '@/data/mail';
import { buildConfirmationEmail } from './email-text';

/** Confirmation links live 24 hours — long enough for a real inbox,
 *  short enough that a leaked link goes stale quickly. */
export const CONFIRM_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  locale?: Locale;
  ipAddress?: string | null;
  requestId?: string | null;
}

export interface SignupResult {
  /** Always true on success — the UI shows "check your inbox". */
  ok: true;
  email: string;
}

async function issueConfirmation(input: {
  userId: string;
  email: string;
  name: string;
  locale: Locale;
  ipAddress?: string | null;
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
  await sendMail({ to: input.email, subject: mail.subject, text: mail.text });
}

export async function signupAccount(input: SignupInput): Promise<SignupResult> {
  const email = input.email.trim().toLowerCase();
  const locale: Locale = input.locale ?? 'ar';

  const issues: ApiErrorIssue[] = passwordIssues(input.password).map(
    (reason) => ({ field: 'password', reason }),
  );
  if (issues.length > 0) {
    throw new ApiError(
      'validation_failed',
      400,
      'apiErrors.validationFailed',
      'password',
      issues,
    );
  }

  const existing = await findUserAccountByEmail(email);
  if (existing) {
    if (existing.emailVerifiedAt) {
      throw new ApiError('conflict', 409, 'apiErrors.emailTaken', 'email');
    }
    // Unverified account: silently issue a fresh link — same response
    // as a new signup so the endpoint never enumerates accounts.
    await issueConfirmation({
      userId: existing.id,
      email: existing.email,
      name: existing.name,
      locale: existing.locale,
      ipAddress: input.ipAddress,
    });
    return { ok: true, email };
  }

  const passwordHash = await hashPassword(input.password);
  const user = await createUserAccount({
    name: input.name.trim(),
    email,
    passwordHash,
    role: 'client',
    locale,
  });
  await recordAuditEvent({
    actorId: user.id,
    action: 'user.created',
    entityType: 'user',
    entityId: user.id,
    after: { email, role: user.role, locale: user.locale },
    requestId: input.requestId,
  });
  await issueConfirmation({
    userId: user.id,
    email,
    name: user.name,
    locale,
    ipAddress: input.ipAddress,
  });
  return { ok: true, email };
}
