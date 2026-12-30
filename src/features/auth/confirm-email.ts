// Email confirmation: consume a single-use token and mark the account
// verified. Returns a plain union — the confirm page renders a
// different message for each outcome, and a used/expired/unknown link
// always says what to do next (request a fresh link or sign up again).
import { hashAuthToken } from '@/lib/auth-token';
import {
  authTokenFailure,
  consumeAuthToken,
  findUsableAuthToken,
} from '@/data/auth-tokens';
import { markEmailVerified, findUserAccountById } from '@/data/users';
import { recordAuditEvent } from '@/data/audit';

export type ConfirmEmailResult =
  | { status: 'confirmed'; email: string }
  | { status: 'expired' }
  | { status: 'used' }
  | { status: 'invalid' };

export async function confirmEmail(
  rawToken: string,
  requestId?: string | null,
): Promise<ConfirmEmailResult> {
  const tokenHash = hashAuthToken(rawToken);
  const token = await findUsableAuthToken(tokenHash);
  if (!token) {
    const failure = await authTokenFailure(tokenHash);
    return { status: failure === 'expired' ? 'expired' : failure === 'used' ? 'used' : 'invalid' };
  }
  if (token.purpose !== 'email_confirm') {
    return { status: 'invalid' };
  }
  // Consume atomically before verifying: the update only lands while
  // usedAt is null, so a mail scanner, prefetcher or a second click
  // racing the first cannot both confirm — the loser reports 'used'.
  const consumed = await consumeAuthToken(token.id);
  if (!consumed) {
    return { status: 'used' };
  }
  await markEmailVerified(token.userId);
  await recordAuditEvent({
    actorId: token.userId,
    action: 'user.email_verified',
    entityType: 'user',
    entityId: token.userId,
    after: { via: 'email_confirm' },
    requestId,
  });
  const user = await findUserAccountById(token.userId);
  return { status: 'confirmed', email: user?.email ?? '' };
}
