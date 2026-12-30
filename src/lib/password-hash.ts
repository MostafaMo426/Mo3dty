// Password hashing with scrypt — a slow, memory-hard algorithm built
// into node:crypto, so no dependency is needed. Each hash carries its
// own random salt and the work parameters, stored as one string:
//   scrypt$N$r$p$saltHex$hashHex
// verifyPassword re-derives with the stored parameters and compares in
// constant time, so a wrong password costs the same as a right one.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 64;
const SALT_BYTES = 16;
// scrypt cost parameters: N=2^14, r=8, p=1 — the interactive-login
// sweet spot (~50–100ms) that makes offline cracking expensive.
const PARAMS = { N: 16384, r: 8, p: 1 } as const;

function derive(
  password: string,
  salt: Buffer,
  params: { N: number; r: number; p: number },
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, params, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

/** Hash a plaintext password for storage. Never log the input. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const key = await derive(password, salt, PARAMS);
  return `scrypt$${PARAMS.N}$${PARAMS.r}$${PARAMS.p}$${salt.toString('hex')}$${key.toString('hex')}`;
}

/** Constant-time check of a plaintext password against a stored hash.
 *  A malformed stored value simply fails — it never throws. */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, n, r, p, saltHex, hashHex] = parts;
  const salt = Buffer.from(saltHex, 'hex');
  const expected = Buffer.from(hashHex, 'hex');
  if (salt.length !== SALT_BYTES || expected.length !== KEY_LENGTH) {
    return false;
  }
  const actual = await derive(password, salt, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  });
  return timingSafeEqual(actual, expected);
}
