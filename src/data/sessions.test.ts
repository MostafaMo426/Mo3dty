// Session lookup: the token is the session id; only unexpired sessions
// resolve, and the result is a plain {userId, role} — never a Prisma
// object. The Prisma client is stubbed at its boundary.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { findSessionByToken } from './sessions';

const state = vi.hoisted(() => ({ findFirst: vi.fn() }));

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    session = { findFirst: state.findFirst };
  },
}));

afterEach(() => state.findFirst.mockReset());

describe('findSessionByToken', () => {
  it('returns userId and role for a live session', async () => {
    state.findFirst.mockResolvedValue({
      userId: 'u-1',
      user: { role: 'owner' },
    });
    await expect(findSessionByToken('tok-1')).resolves.toEqual({
      userId: 'u-1',
      role: 'owner',
    });
    const args = state.findFirst.mock.calls[0]?.[0] as {
      where: { id: string; expiresAt: { gt: Date } };
    };
    expect(args.where.id).toBe('tok-1');
    expect(args.where.expiresAt.gt).toBeInstanceOf(Date);
  });

  it('returns null for an unknown or expired token', async () => {
    state.findFirst.mockResolvedValue(null);
    await expect(findSessionByToken('gone')).resolves.toBeNull();
  });
});
