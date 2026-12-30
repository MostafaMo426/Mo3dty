// Resend the confirmation email, rate limited per account and per IP
// on the shared RateLimitBucket counter (the same counter sign-in and
// password reset use). The response is identical whether or not the
// address exists — the endpoint never reveals registered emails.
import { ApiError } from '@/lib/api-error';
import { findUserAccountByEmail } from '@/data/users';
import { hitRateLimit } from '@/data/rate-limit';
import { issueConfirmation } from './issue-auth-mail';
import { resendRules } from './auth-rate-limits';

export interface ResendResult {
  ok: true;
}

export async function resendConfirmation(input: {
  email: string;
  ipAddress?: string | null;
}): Promise<ResendResult> {
  const email = input.email.trim().toLowerCase();
  const ip = input.ipAddress ?? 'unknown';

  for (const rule of resendRules(email, ip)) {
    const result = await hitRateLimit(rule.key, rule.limit, rule.windowMs);
    if (!result.allowed) {
      throw new ApiError('rate_limited', 429, 'apiErrors.rateLimited');
    }
  }

  const user = await findUserAccountByEmail(email);
  if (user && !user.emailVerifiedAt) {
    await issueConfirmation({
      userId: user.id,
      email: user.email,
      name: user.name,
      locale: user.locale,
      ipAddress: input.ipAddress,
    });
  }
  // Unknown or already-verified addresses get the same ok — no
  // enumeration through the resend endpoint either.
  return { ok: true };
}
