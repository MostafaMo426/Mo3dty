// Single-use auth tokens (email confirmation, password reset). Stores
// only the sha256 of the emailed token; a token is usable exactly once
// — usedAt is set on consumption and expiresAt bounds its lifetime.
import { prisma } from './database';

export type AuthTokenPurpose = 'email_confirm' | 'password_reset';

export interface IssuedAuthToken {
  id: string;
  userId: string;
  purpose: AuthTokenPurpose;
  expiresAt: Date;
}

export interface UsableAuthToken {
  id: string;
  userId: string;
  purpose: AuthTokenPurpose;
}

/** Persist a token by hash; returns the row id and expiry. The raw
 *  token never reaches this layer — callers hash before calling. */
export async function createAuthToken(input: {
  userId: string;
  purpose: AuthTokenPurpose;
  tokenHash: string;
  expiresAt: Date;
  ipAddress?: string | null;
}): Promise<IssuedAuthToken> {
  return prisma().authToken.create({
    data: {
      userId: input.userId,
      purpose: input.purpose,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      ipAddress: input.ipAddress ?? null,
    },
    select: { id: true, userId: true, purpose: true, expiresAt: true },
  });
}

/** The live (unused, unexpired) token for a hash, or null. Used and
 *  expired rows are indistinguishable here — the feature layer decides
 *  which message the user sees by checking expiry separately. */
export async function findUsableAuthToken(
  tokenHash: string,
): Promise<UsableAuthToken | null> {
  const row = await prisma().authToken.findFirst({
    where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
    select: { id: true, userId: true, purpose: true },
  });
  return row;
}

/** Why a token lookup failed, so the UI can say what to do. */
export async function authTokenFailure(
  tokenHash: string,
): Promise<'unknown' | 'used' | 'expired'> {
  const row = await prisma().authToken.findUnique({
    where: { tokenHash },
    select: { usedAt: true, expiresAt: true },
  });
  if (!row) return 'unknown';
  if (row.usedAt) return 'used';
  return 'expired';
}

/** Atomically consume a token: the update only lands while usedAt is
 *  still null, so two concurrent confirms cannot both succeed — the
 *  loser sees count 0 and reports 'used'. */
export async function consumeAuthToken(id: string): Promise<boolean> {
  const result = await prisma().authToken.updateMany({
    where: { id, usedAt: null },
    data: { usedAt: new Date() },
  });
  return result.count === 1;
}
