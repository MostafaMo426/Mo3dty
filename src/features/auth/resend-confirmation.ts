// Resend the confirmation email, rate limited per account and per IP
// on the shared RateLimitBucket counter (the same counter sign-in and
// password reset use). The response is identical whether or not the
// address exists — the endpoint never reveals registered emails.
import { ApiError } from '@/lib/api-error';
import { hashAuthToken, generateAuthToken } from '@/lib/auth-token';
import { serverEnv } from '@/lib/env';
import type { Locale } from '@/lib/i18n';
import { findUserAccountByEmail } from '@/data/users';
import { createAuthToken } from '@/data/auth-tokens';
import { hitRateLimit } from '@/data/rate-limit';
import { sendMail } from '@/data/mail';
import { buildConfirmationEmail } from './email-text';
import { CONFIRM_TOKEN_TTL_MS } from './signup';

const EMAIL_LIMIT = 3;
const EMAIL_WINDOW_MS = 60 * 60 * 1000;
const IP_LIMIT = 10;
const IP_WINDOW_MS = 60 * 60 * 1000;

export interface ResendResult {
  ok: true;
}

export async function resendConfirmation(input: {
  email: string;
  ipAddress?: string | null;
}): Promise<ResendResult> {
  const email = input.email.trim().toLowerCase();
  const ip = input.ipAddress ?? 'unknown';

  for (const [key, limit, windowMs] of [
    [`confirm-resend:email:${email}`, EMAIL_LIMIT, EMAIL_WINDOW_MS],
    [`confirm-resend:ip:${ip}`, IP_LIMIT, IP_WINDOW_MS],
  ] as const) {
    const result = await hitRateLimit(key, limit, windowMs);
    if (!result.allowed) {
      throw new ApiError('rate_limited', 429, 'apiErrors.rateLimited');
    }
  }

  const user = await findUserAccountByEmail(email);
  if (user && !user.emailVerifiedAt) {
    const token = generateAuthToken();
    await createAuthToken({
      userId: user.id,
      purpose: 'email_confirm',
      tokenHash: hashAuthToken(token),
      expiresAt: new Date(Date.now() + CONFIRM_TOKEN_TTL_MS),
      ipAddress: input.ipAddress,
    });
    const env = serverEnv();
    const confirmUrl = `${env.appUrl}/${user.locale}/auth/confirm?token=${encodeURIComponent(token)}`;
    const mail = buildConfirmationEmail({
      locale: user.locale as Locale,
      name: user.name,
      confirmUrl,
    });
    await sendMail({ to: user.email, subject: mail.subject, text: mail.text });
  }
  // Unknown or already-verified addresses get the same ok — no
  // enumeration through the resend endpoint either.
  return { ok: true };
}
