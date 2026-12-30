// Rate-limit budgets for the auth endpoints, in one place so signup,
// resend, sign-in and password reset all draw from the same counter
// table with consistent windows. Each entry names its bucket key
// builder, attempt limit and window length.
export interface RateLimitRule {
  /** Bucket key — must embed the account and/or the client IP. */
  key: string;
  limit: number;
  windowMs: number;
}

const HOUR_MS = 60 * 60 * 1000;

export function signupRules(email: string, ip: string): RateLimitRule[] {
  return [
    { key: `signup:email:${email}`, limit: 3, windowMs: HOUR_MS },
    { key: `signup:ip:${ip}`, limit: 10, windowMs: HOUR_MS },
  ];
}

export function resendRules(email: string, ip: string): RateLimitRule[] {
  return [
    { key: `confirm-resend:email:${email}`, limit: 3, windowMs: HOUR_MS },
    { key: `confirm-resend:ip:${ip}`, limit: 10, windowMs: HOUR_MS },
  ];
}
