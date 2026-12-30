// Signup feature: password policy before the rate limit so rejected
// attempts never burn the budget, then create-or-resend with identical
// 201 for every duplicate kind, account-exists mail for verified
// duplicates, and audit on mail failure. Data layer and mail are
// mocked — no database, no network.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api-error';
import { signupAccount } from './signup';

const users = vi.hoisted(() => ({
  createUserAccount: vi.fn(),
  findUserAccountByEmail: vi.fn(),
}));
const tokens = vi.hoisted(() => ({ createAuthToken: vi.fn() }));
const audit = vi.hoisted(() => ({ recordAuditEvent: vi.fn() }));
const mail = vi.hoisted(() => ({ sendMail: vi.fn() }));
const rateLimit = vi.hoisted(() => ({ hitRateLimit: vi.fn() }));

vi.mock('@/data/users', () => users);
vi.mock('@/data/auth-tokens', () => tokens);
vi.mock('@/data/audit', () => audit);
vi.mock('@/data/mail', () => mail);
vi.mock('@/data/rate-limit', () => rateLimit);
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

const VALID = {
  name: 'Test User',
  email: 'New@Example.com',
  password: 'Str0ng-Passw0rd',
  locale: 'en' as const,
  ipAddress: '1.2.3.4',
};

beforeEach(() => {
  vi.clearAllMocks();
  rateLimit.hitRateLimit.mockResolvedValue({ allowed: true, retryAfterSeconds: 0 });
  users.findUserAccountByEmail.mockResolvedValue(null);
  users.createUserAccount.mockImplementation(async (input: Record<string, unknown>) => ({
    id: 'user-1',
    role: 'client',
    locale: 'en',
    ...input,
  }));
  tokens.createAuthToken.mockResolvedValue({ id: 'tok-1' });
  mail.sendMail.mockResolvedValue({ delivered: true, via: 'log' });
});

describe('signupAccount', () => {
  it('creates the account, issues a token, sends mail and audits', async () => {
    const result = await signupAccount(VALID);
    expect(result).toEqual({ ok: true, email: 'new@example.com' });
    expect(rateLimit.hitRateLimit).toHaveBeenCalledTimes(2);
    expect(users.createUserAccount).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'new@example.com',
        role: 'client',
        locale: 'en',
      }),
    );
    const created = users.createUserAccount.mock.calls[0]?.[0] as { passwordHash: string };
    expect(created.passwordHash).toMatch(/^scrypt\$/);
    expect(created.passwordHash).not.toContain(VALID.password);
    expect(tokens.createAuthToken).toHaveBeenCalledWith(
      expect.objectContaining({ purpose: 'email_confirm', userId: 'user-1' }),
    );
    expect(mail.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'new@example.com' }),
    );
    expect(audit.recordAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'user.created', entityId: 'user-1' }),
    );
  });

  it('rejects with 429 before any write when a bucket is exhausted', async () => {
    rateLimit.hitRateLimit
      .mockResolvedValueOnce({ allowed: true, retryAfterSeconds: 0 })
      .mockResolvedValueOnce({ allowed: false, retryAfterSeconds: 600 });
    await expect(signupAccount(VALID)).rejects.toMatchObject({
      status: 429,
      code: 'rate_limited',
    });
    expect(users.createUserAccount).not.toHaveBeenCalled();
    expect(mail.sendMail).not.toHaveBeenCalled();
    expect(users.findUserAccountByEmail).not.toHaveBeenCalled();
  });

  it('rejects a weak password with field issues and creates nothing', async () => {
    await expect(
      signupAccount({ ...VALID, password: 'short' }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      code: 'validation_failed',
      field: 'password',
    });
    expect(rateLimit.hitRateLimit).not.toHaveBeenCalled();
    expect(users.createUserAccount).not.toHaveBeenCalled();
    expect(mail.sendMail).not.toHaveBeenCalled();
  });

  it('does not let policy failures consume the signup budget', async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await expect(
        signupAccount({ ...VALID, password: 'weak' }),
      ).rejects.toMatchObject({ status: 400 });
    }
    expect(rateLimit.hitRateLimit).not.toHaveBeenCalled();
    const result = await signupAccount(VALID);
    expect(result).toEqual({ ok: true, email: 'new@example.com' });
    expect(rateLimit.hitRateLimit).toHaveBeenCalledTimes(2);
  });

  it('reports issues for every broken password rule', async () => {
    try {
      await signupAccount({ ...VALID, password: '!!!' });
      expect.unreachable();
    } catch (error) {
      const apiError = error as ApiError;
      expect(apiError.issues?.map((i) => i.reason)).toEqual(
        expect.arrayContaining(['tooShort', 'noLetter', 'noDigit']),
      );
    }
  });

  it('answers a verified duplicate with the same 201 and an account-exists mail', async () => {
    users.findUserAccountByEmail.mockResolvedValue({
      id: 'u-old',
      name: 'Old',
      email: 'new@example.com',
      locale: 'en',
      emailVerifiedAt: new Date(),
    });
    const result = await signupAccount(VALID);
    expect(result).toEqual({ ok: true, email: 'new@example.com' });
    expect(users.createUserAccount).not.toHaveBeenCalled();
    expect(tokens.createAuthToken).not.toHaveBeenCalled();
    expect(mail.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'new@example.com',
        subject: expect.stringContaining('account'),
      }),
    );
  });

  it('silently resends for an unverified duplicate — same ok response', async () => {
    users.findUserAccountByEmail.mockResolvedValue({
      id: 'u-pending',
      name: 'Pending',
      email: 'new@example.com',
      locale: 'ar',
      emailVerifiedAt: null,
    });
    const result = await signupAccount(VALID);
    expect(result.ok).toBe(true);
    expect(users.createUserAccount).not.toHaveBeenCalled();
    expect(tokens.createAuthToken).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'u-pending', purpose: 'email_confirm' }),
    );
    expect(mail.sendMail).toHaveBeenCalled();
  });

  it('audits auth.mail_failed when the provider rejects, still returning ok', async () => {
    mail.sendMail.mockResolvedValue({ delivered: false, reason: 'resend_http_401' });
    const result = await signupAccount(VALID);
    expect(result.ok).toBe(true);
    expect(audit.recordAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'auth.mail_failed',
        entityId: 'user-1',
        after: expect.objectContaining({ reason: 'resend_http_401' }),
      }),
    );
  });
});
