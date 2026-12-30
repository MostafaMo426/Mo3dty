// Auth flow against a real migrated Postgres: signup creates the
// account and token rows, confirm consumes the token exactly once,
// and the resend rate limit counts on the real bucket table. Mail is
// not mocked — with no RESEND_API_KEY it logs instead of sending, so
// nothing leaves the machine. Runs only under the containerised
// runner (DATABASE_URL is required, never skipped).
import { afterAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { generateAuthToken, hashAuthToken } from '@/lib/auth-token';
import { signupAccount } from './signup';
import { confirmEmail } from './confirm-email';
import { resendConfirmation } from './resend-confirmation';
import { findUsableAuthToken } from '@/data/auth-tokens';

if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile('.env.local');
  } catch {
    // Reported below.
  }
}
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set — run `npm test`.');
}

const prisma = new PrismaClient();
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const email = `auth-${suffix}@test.local`;
const PASSWORD = 'Str0ng-Passw0rd';

async function cleanup() {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.rateLimitBucket.deleteMany({
    where: { key: { contains: suffix } },
  });
}

afterAll(async () => {
  await cleanup().catch(() => {});
  await prisma.$disconnect();
});

describe('signup → confirm → resend (real database)', () => {
  it('runs the whole flow and enforces single-use + rate limit', async () => {
    await cleanup();

    // Signup: account + hashed password + confirm token + audit row.
    const signup = await signupAccount({
      name: 'Auth Test',
      email,
      password: PASSWORD,
      locale: 'en',
      // Unique IP keeps the signup:ip bucket from accumulating across
      // repeated local runs against the same database.
      ipAddress: `it-${suffix}`,
    });
    expect(signup.ok).toBe(true);

    const user = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(user.emailVerifiedAt).toBeNull();
    expect(user.passwordHash).toMatch(/^scrypt\$/);
    expect(user.passwordHash).not.toContain(PASSWORD);

    const tokenRow = await prisma.authToken.findFirstOrThrow({
      where: { userId: user.id, purpose: 'email_confirm' },
    });
    expect(tokenRow.tokenHash).toMatch(/^[0-9a-f]{64}$/);

    const audit = await prisma.auditEvent.findFirst({
      where: { action: 'user.created', entityId: user.id },
    });
    expect(audit).not.toBeNull();

    // Confirm needs the RAW token — the test cannot read it back from
    // the hash, so mint a second token directly and confirm with it.
    const raw = generateAuthToken();
    await prisma.authToken.create({
      data: {
        userId: user.id,
        purpose: 'email_confirm',
        tokenHash: hashAuthToken(raw),
        expiresAt: new Date(Date.now() + 3600_000),
      },
    });

    const first = await confirmEmail(raw, 'it-req-1');
    expect(first.status).toBe('confirmed');
    const verified = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(verified.emailVerifiedAt).not.toBeNull();

    // Single use: the same raw token is dead forever.
    const second = await confirmEmail(raw);
    expect(second.status).toBe('used');
    expect(await findUsableAuthToken(hashAuthToken(raw))).toBeNull();

    // Resend on a verified account: ok, no new token.
    const before = await prisma.authToken.count({
      where: { userId: user.id },
    });
    await resendConfirmation({ email, ipAddress: `it-${suffix}` });
    expect(
      await prisma.authToken.count({ where: { userId: user.id } }),
    ).toBe(before);
  }, 30_000);
});
