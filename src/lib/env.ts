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
  const isProduction = process.env.NODE_ENV === 'production';
  // In production every emailed link must go somewhere real: without
  // these, mail.ts would log confirmation links to the server console
  // and APP_URL would point at localhost — silent breakage, so fail
  // loudly at boot instead. Development and tests keep the log
  // transport and the localhost default.
  const optional = (name: string): string | null => {
    const value = process.env[name];
    if (isProduction && !value) {
      throw new EnvError(name, 'is required in production');
    }
    return value ?? null;
  };
  const resendApiKey = optional('RESEND_API_KEY');
  const mailFrom = optional('MAIL_FROM');
  const appUrl = process.env.APP_URL ?? (isProduction ? null : 'http://localhost:3000');
  if (!appUrl) throw new EnvError('APP_URL', 'is required in production');
  return {
    databaseUrl,
    appVersion: packageJson.version,
    commitSha:
      process.env.RAILWAY_GIT_COMMIT_SHA ??
      process.env.VERCEL_GIT_COMMIT_SHA ??
      process.env.GIT_COMMIT_SHA ??
      null,
    appUrl,
    resendApiKey,
    mailFrom,
  };
}
