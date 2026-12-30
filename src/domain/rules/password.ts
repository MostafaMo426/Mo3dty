// Password policy as a pure domain rule: the one place that decides
// what a usable password looks like, callable from the signup schema,
// the reset flow and any test without a framework or database.
// Returns stable reason codes the API layer maps to message keys.

export type PasswordIssue =
  | 'tooShort'
  | 'tooLong'
  | 'noLetter'
  | 'noDigit';

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;

/** Every rule the password breaks; empty means acceptable. */
export function passwordIssues(password: string): PasswordIssue[] {
  const issues: PasswordIssue[] = [];
  if (password.length < PASSWORD_MIN_LENGTH) issues.push('tooShort');
  if (password.length > PASSWORD_MAX_LENGTH) issues.push('tooLong');
  if (!/[A-Za-z]/.test(password)) issues.push('noLetter');
  if (!/[0-9]/.test(password)) issues.push('noDigit');
  return issues;
}

export function isAcceptablePassword(password: string): boolean {
  return passwordIssues(password).length === 0;
}
