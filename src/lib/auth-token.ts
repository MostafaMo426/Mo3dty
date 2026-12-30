// Single-use link tokens for email confirmation and password reset.
// generateAuthToken returns the raw token that goes into the emailed
// URL; hashAuthToken produces the only form ever stored — a sha256
// hex digest — so a database leak never yields a usable link.
import { createHash, randomBytes } from 'node:crypto';

const TOKEN_BYTES = 32;

/** A fresh URL-safe token (~256 bits of entropy). */
export function generateAuthToken(): string {
  return randomBytes(TOKEN_BYTES).toString('base64url');
}

/** The stored form of a token: sha256 hex. */
export function hashAuthToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
