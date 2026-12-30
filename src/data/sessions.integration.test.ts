// Integration: findSessionByToken against a real Postgres — a live
// session resolves to {userId, role}, an expired one does not, and an
// unknown token is null. Fixtures are created and deleted inside the
// test; nothing is left behind.
import { afterAll, describe, expect, it } from 'vitest';
import { prisma } from './database';
import { findSessionByToken } from './sessions';

const suffix = `${Date.now()}-it`;
const userId = `it-session-user-${suffix}`;
const liveToken = `it-session-live-${suffix}`;
const expiredToken = `it-session-expired-${suffix}`;
const unknownToken = `it-session-unknown-${suffix}`;

afterAll(async () => {
  await prisma().session.deleteMany({
    where: { id: { in: [liveToken, expiredToken] } },
  });
  await prisma().user.deleteMany({ where: { id: userId } });
  await prisma().$disconnect();
});

describe('findSessionByToken (integration)', () => {
  it('resolves a live session and rejects expired or unknown tokens', async () => {
    await prisma().user.create({
      data: { id: userId, name: 'IT Owner', email: `it-${suffix}@test.local`, role: 'owner', passwordHash: 'test-only' },
    });
    await prisma().session.createMany({
      data: [
        { id: liveToken, userId, expiresAt: new Date(Date.now() + 3600_000) },
        { id: expiredToken, userId, expiresAt: new Date(Date.now() - 1000) },
      ],
    });

    await expect(findSessionByToken(liveToken)).resolves.toEqual({
      userId,
      role: 'owner',
    });
    await expect(findSessionByToken(expiredToken)).resolves.toBeNull();
    await expect(findSessionByToken(unknownToken)).resolves.toBeNull();
  });
});
