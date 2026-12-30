// Password policy: length bounds plus at least one letter and one
// digit, reported as stable reason codes.
import { describe, expect, it } from 'vitest';
import {
  isAcceptablePassword,
  passwordIssues,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from './password';

describe('passwordIssues', () => {
  it('accepts a letter-and-digit password at the minimum length', () => {
    expect(passwordIssues('abcd1234ef')).toEqual([]);
    expect(isAcceptablePassword('abcd1234ef')).toBe(true);
  });

  it('rejects passwords shorter than the minimum', () => {
    expect(passwordIssues('Ab1')).toContain('tooShort');
    expect(passwordIssues('a'.repeat(PASSWORD_MIN_LENGTH - 2) + '1')).toContain('tooShort');
  });

  it('rejects passwords longer than the maximum', () => {
    const long = 'a1' + 'b'.repeat(PASSWORD_MAX_LENGTH);
    expect(passwordIssues(long)).toContain('tooLong');
  });

  it('rejects a password with no letter', () => {
    expect(passwordIssues('1234567890')).toContain('noLetter');
  });

  it('rejects a password with no digit', () => {
    expect(passwordIssues('abcdefghij')).toContain('noDigit');
  });

  it('reports every broken rule at once', () => {
    expect(passwordIssues('!!!')).toEqual(
      expect.arrayContaining(['tooShort', 'noLetter', 'noDigit']),
    );
  });
});
