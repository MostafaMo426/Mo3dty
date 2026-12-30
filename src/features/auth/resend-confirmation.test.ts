// Resend-confirmation feature: rate limits hit before any lookup,
// unverified accounts get a fresh token + email, verified and unknown
// addresses get the same ok — no enumeration. Data layer mocked.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resendConfirmation } from './resend-confirmation';

const users = vi.hoisted(() => ({ findUserAccountByEmail: vi.fn() }));
const tokens = vi.hoisted(() => ({ createAuthToken: vi.fn() }));
const rateLimit = vi.hoisted(() => ({ hitRateLimit: vi.fn() }));
const mail = vi.hoisted(() => ({ sendMail: vi.fn() }));

vi.mock('@/data/users', () => users);
vi.mock('@/data/auth-tokens', () => tokens);
vi.mock('@/data/rate-limit', () => rateLimit);
vi.mock('@/data/mail', () => mail);
vi.mock('@/lib/env', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/env')>()),
  serverEnv: () => ({
    databaseUrl: 'postgresql://x',
    appVersion: '0.0.0',
    commitSha: null,
    appUrl: 'https://app.test',
    resendApiKey: null,
    mailFrom: null,
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  rateLimit.hitRateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 0 });
  mail.sendMail.mockResolvedValue({ delivered: true, via: 'log' });
});

describe('resendConfirmation', () => {
  it('sends a fresh link to an unverified account', async () => {
    users.findUserAccountByEmail.mockResolvedValue({
      id: 'u-1',
      name: 'Pending',
      email: 'p@x.com',
      locale: 'ar',
      emailVerifiedAt: null,
    });
    const result = await resendConfirmation({ email: 'P@X.com', ipAddress: '1.2.3.4' });
    expect(result).toEqual({ ok: true });
    expect(rateLimit.hitRateLimit).toHaveBeenCalledTimes(2);
    expect(tokens.createAuthToken).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'u-1', purpose: 'email_confirm' }),
    );
    expect(mail.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'p@x.com' }),
    );
  });

  it('answers ok without sending for verified or unknown addresses', async () => {
    users.findUserAccountByEmail.mockResolvedValue({
      id: 'u-2',
      emailVerifiedAt: new Date(),
    });
    expect(await resendConfirmation({ email: 'v@x.com' })).toEqual({ ok: true });
    expect(mail.sendMail).not.toHaveBeenCalled();

    users.findUserAccountByEmail.mockResolvedValue(null);
    expect(await resendConfirmation({ email: 'none@x.com' })).toEqual({ ok: true });
    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  it('throws 429 rate_limited once a bucket is exhausted', async () => {
    rateLimit.hitRateLimit
      .mockResolvedValueOnce({ allowed: true, retryAfterSeconds: 0 })
      .mockResolvedValueOnce({ allowed: false, retryAfterSeconds: 600 });
    await expect(
      resendConfirmation({ email: 'p@x.com', ipAddress: '9.9.9.9' }),
    ).rejects.toMatchObject({ status: 429, code: 'rate_limited' });
    expect(users.findUserAccountByEmail).not.toHaveBeenCalled();
  });
});
