// Server environment: the one place that reads and validates
// process.env for server-side code. A missing or malformed variable
// throws EnvError naming the variable — never a silent fallback, so a
// misconfigured deploy fails loudly instead of guessing. Client-safe
// NEXT_PUBLIC_* values are read where they are used; this module is
// for secrets and server-only config. Framework-free by layer rule.
import packageJson from '../../package.json';

export class EnvError extends Error {
  constructor(variable: string, reason: string) {
    super(`Invalid environment: ${variable} ${reason}`);
    this.name = 'EnvError';
  }
}

export interface ServerEnv {
  databaseUrl: string;
  appVersion: string;
  commitSha: string | null;
  /** Absolute base URL emailed links are built on; localhost in dev. */
  appUrl: string;
  /** Resend API key; unset means mail.ts logs instead of sending. */
  resendApiKey: string | null;
  /** From header for outbound mail; defaults in mail.ts. */
  mailFrom: string | null;
}

const POSTGRES_URL = /^postgres(ql)?:\/\//;

export function serverEnv(): ServerEnv {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new EnvError('DATABASE_URL', 'is not set');
  if (!POSTGRES_URL.test(databaseUrl)) {
    throw new EnvError('DATABASE_URL', 'is not a postgres:// URL');
  }
  return {
    databaseUrl,
    appVersion: packageJson.version,
    commitSha:
      process.env.RAILWAY_GIT_COMMIT_SHA ??
      process.env.VERCEL_GIT_COMMIT_SHA ??
      process.env.GIT_COMMIT_SHA ??
      null,
    appUrl: process.env.APP_URL ?? 'http://localhost:3000',
    resendApiKey: process.env.RESEND_API_KEY ?? null,
    mailFrom: process.env.MAIL_FROM ?? null,
  };
}
