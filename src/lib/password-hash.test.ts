// scrypt password hashing: round-trip, per-hash salt, constant-time
// verify, and rejection of malformed stored values. Pure node:crypto —
// no framework, no database.
import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password-hash';

describe('hashPassword / verifyPassword', () => {
  it('verifies the password it hashed', async () => {
    const hash = await hashPassword('correct horse 9');
    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(await verifyPassword('correct horse 9', hash)).toBe(true);
  });

  it('rejects a wrong password', async () => {
    const hash = await hashPassword('right-password-1');
    expect(await verifyPassword('wrong-password-1', hash)).toBe(false);
  });

  it('salts every hash differently', async () => {
    const a = await hashPassword('same-password-1');
    const b = await hashPassword('same-password-1');
    expect(a).not.toBe(b);
    expect(await verifyPassword('same-password-1', a)).toBe(true);
    expect(await verifyPassword('same-password-1', b)).toBe(true);
  });

  it('fails closed on malformed stored values', async () => {
    for (const bad of ['', 'plaintext', 'scrypt$1$2$3$zz$yy', 'bcrypt$xx']) {
      expect(await verifyPassword('anything-1', bad)).toBe(false);
    }
  });
});
