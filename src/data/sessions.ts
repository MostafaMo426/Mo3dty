// Session lookups for the request context. The session id IS the
// bearer token (schema comment on Session); the function returns a
// plain result — never a Prisma object — or null when the token is
// unknown or expired. Auth issuing sessions is a later phase; until
// then no request carries the cookie and every context is anonymous.
import { prisma } from './database';
import type { UserRole } from '@/domain/types/user';

export interface SessionContext {
  userId: string;
  role: UserRole;
}

/** Resolve a session token to its user and role, or null. */
export async function findSessionByToken(
  token: string,
): Promise<SessionContext | null> {
  const session = await prisma().session.findFirst({
    where: { id: token, expiresAt: { gt: new Date() } },
    select: { userId: true, user: { select: { role: true } } },
  });
  if (!session) return null;
  return { userId: session.userId, role: session.user.role };
}
