// Auth token generation and hashing: raw tokens are url-safe and
// unique, stored hashes are deterministic sha256 so lookups match.
import { describe, expect, it } from 'vitest';
import { generateAuthToken, hashAuthToken } from './auth-token';

describe('generateAuthToken', () => {
  it('produces url-safe unique tokens', () => {
    const a = generateAuthToken();
    const b = generateAuthToken();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(a.length).toBeGreaterThanOrEqual(40);
  });
});

describe('hashAuthToken', () => {
  it('is deterministic and never equals the raw token', () => {
    const token = generateAuthToken();
    const hash = hashAuthToken(token);
    expect(hashAuthToken(token)).toBe(hash);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain(token);
  });
});
