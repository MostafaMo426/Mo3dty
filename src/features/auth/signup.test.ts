// Signup feature: password policy enforcement, duplicate handling
// (verified → conflict, unverified → silent resend), token issuance,
// mail and the audit entry. Data layer and mail are mocked — no
// database, no network.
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

vi.mock('@/data/users', () => users);
vi.mock('@/data/auth-tokens', () => tokens);
vi.mock('@/data/audit', () => audit);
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

const VALID = {
  name: 'Test User',
  email: 'New@Example.com',
  password: 'Str0ng-Passw0rd',
  locale: 'en' as const,
};

beforeEach(() => {
  vi.clearAllMocks();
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

  it('rejects a weak password with field issues and creates nothing', async () => {
    await expect(
      signupAccount({ ...VALID, password: 'short' }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      code: 'validation_failed',
      field: 'password',
    });
    expect(users.createUserAccount).not.toHaveBeenCalled();
    expect(mail.sendMail).not.toHaveBeenCalled();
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

  it('refuses a verified duplicate email with 409', async () => {
    users.findUserAccountByEmail.mockResolvedValue({
      id: 'u-old',
      emailVerifiedAt: new Date(),
    });
    await expect(signupAccount(VALID)).rejects.toMatchObject({
      status: 409,
      code: 'conflict',
      field: 'email',
    });
    expect(users.createUserAccount).not.toHaveBeenCalled();
    expect(mail.sendMail).not.toHaveBeenCalled();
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
});
