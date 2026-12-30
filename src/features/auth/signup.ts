// Account signup: the password policy runs first so rejected attempts
// never consume the rate-limit budget, then the rate limit (the same
// counter resend, sign-in and reset use), then create-or-resend — the
// limit still sits ahead of every write and every send.
// Every outcome returns the same 201 {ok, email} — verified, unverified
// and unknown addresses are indistinguishable, so the endpoint never
// enumerates accounts: a verified duplicate gets a short "you already
// have an account" note, an unverified one a fresh confirmation link.
// Every write lands one audit entry through the one helper.
import { ApiError } from '@/lib/api-error';
import { hashPassword } from '@/lib/password-hash';
import type { Locale } from '@/lib/i18n';
import { passwordIssues } from '@/domain/rules/password';
import type { ApiErrorIssue } from '@/lib/api-error';
import {
  createUserAccount,
  findUserAccountByEmail,
} from '@/data/users';
import { hitRateLimit } from '@/data/rate-limit';
import { recordAuditEvent } from '@/data/audit';
import { issueConfirmation, sendAccountExistsNote } from './issue-auth-mail';
import { signupRules } from './auth-rate-limits';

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

export async function signupAccount(input: SignupInput): Promise<SignupResult> {
  const email = input.email.trim().toLowerCase();
  const locale: Locale = input.locale ?? 'ar';
  const ip = input.ipAddress ?? 'unknown';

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

  // Abuse stop before any write or send: same counter family as resend.
  for (const rule of signupRules(email, ip)) {
    const result = await hitRateLimit(rule.key, rule.limit, rule.windowMs);
    if (!result.allowed) {
      throw new ApiError('rate_limited', 429, 'apiErrors.rateLimited');
    }
  }

  const existing = await findUserAccountByEmail(email);
  if (existing) {
    if (existing.emailVerifiedAt) {
      // Same 201 as everyone else — only the mailbox differs: the owner
      // hears "you already have an account", nobody learns anything.
      await sendAccountExistsNote({
        userId: existing.id,
        email: existing.email,
        name: existing.name,
        locale: existing.locale,
        requestId: input.requestId,
      });
      return { ok: true, email };
    }
    // Unverified account: silently issue a fresh link — same response
    // as a new signup so the endpoint never enumerates accounts.
    await issueConfirmation({
      userId: existing.id,
      email: existing.email,
      name: existing.name,
      locale: existing.locale,
      ipAddress: input.ipAddress,
      requestId: input.requestId,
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
    requestId: input.requestId,
  });
  return { ok: true, email };
}
