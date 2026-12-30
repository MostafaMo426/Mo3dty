// Confirm-email feature: valid token verifies the account and audits;
// used, expired and unknown tokens each get their own outcome so the
// page can say what to do. Data layer mocked — no database.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { confirmEmail } from './confirm-email';
import { hashAuthToken } from '@/lib/auth-token';

const tokens = vi.hoisted(() => ({
  findUsableAuthToken: vi.fn(),
  authTokenFailure: vi.fn(),
  consumeAuthToken: vi.fn(),
}));
const users = vi.hoisted(() => ({
  markEmailVerified: vi.fn(),
  findUserAccountById: vi.fn(),
}));
const audit = vi.hoisted(() => ({ recordAuditEvent: vi.fn() }));

vi.mock('@/data/auth-tokens', () => tokens);
vi.mock('@/data/users', () => users);
vi.mock('@/data/audit', () => audit);

const RAW = 'raw-token-value';
const HASH = hashAuthToken(RAW);

beforeEach(() => {
  vi.clearAllMocks();
  tokens.consumeAuthToken.mockResolvedValue(true);
  users.findUserAccountById.mockResolvedValue({ email: 'a@b.c' });
});

describe('confirmEmail', () => {
  it('confirms a usable token: marks used, verifies, audits', async () => {
    tokens.findUsableAuthToken.mockResolvedValue({
      id: 'tok-1',
      userId: 'u-1',
      purpose: 'email_confirm',
    });
    const result = await confirmEmail(RAW, 'req-1');
    expect(result).toEqual({ status: 'confirmed', email: 'a@b.c' });
    expect(tokens.findUsableAuthToken).toHaveBeenCalledWith(HASH);
    expect(tokens.consumeAuthToken).toHaveBeenCalledWith('tok-1');
    expect(users.markEmailVerified).toHaveBeenCalledWith('u-1');
    expect(audit.recordAuditEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'user.email_verified',
        entityId: 'u-1',
        requestId: 'req-1',
      }),
    );
  });

  it('reports used when the token row was already consumed', async () => {
    tokens.findUsableAuthToken.mockResolvedValue(null);
    tokens.authTokenFailure.mockResolvedValue('used');
    expect(await confirmEmail(RAW)).toEqual({ status: 'used' });
    expect(users.markEmailVerified).not.toHaveBeenCalled();
  });

  it('reports expired when the token outlived its window', async () => {
    tokens.findUsableAuthToken.mockResolvedValue(null);
    tokens.authTokenFailure.mockResolvedValue('expired');
    expect(await confirmEmail(RAW)).toEqual({ status: 'expired' });
  });

  it('reports used when a concurrent request consumed the token first', async () => {
    tokens.findUsableAuthToken.mockResolvedValue({
      id: 'tok-1',
      userId: 'u-1',
      purpose: 'email_confirm',
    });
    tokens.consumeAuthToken.mockResolvedValue(false);
    expect(await confirmEmail(RAW)).toEqual({ status: 'used' });
    expect(users.markEmailVerified).not.toHaveBeenCalled();
  });

  it('reports invalid for an unknown token or wrong purpose', async () => {
    tokens.findUsableAuthToken.mockResolvedValue(null);
    tokens.authTokenFailure.mockResolvedValue('unknown');
    expect(await confirmEmail(RAW)).toEqual({ status: 'invalid' });

    tokens.findUsableAuthToken.mockResolvedValue({
      id: 'tok-2',
      userId: 'u-1',
      purpose: 'password_reset',
    });
    expect(await confirmEmail(RAW)).toEqual({ status: 'invalid' });
    expect(tokens.consumeAuthToken).not.toHaveBeenCalled();
  });
});
