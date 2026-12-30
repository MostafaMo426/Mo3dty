// Server env validation: DATABASE_URL is required and must be a
// postgres URL; the app version comes from package.json and the commit
// from the platform's env vars when present.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EnvError, serverEnv } from './env';
import packageJson from '../../package.json';

const ORIGINAL = { ...process.env };

afterEach(() => {
  vi.unstubAllEnvs();
  process.env = { ...ORIGINAL };
});

describe('serverEnv', () => {
  it('throws EnvError naming the variable when DATABASE_URL is missing', () => {
    delete process.env.DATABASE_URL;
    expect(() => serverEnv()).toThrow(EnvError);
    expect(() => serverEnv()).toThrow(/DATABASE_URL/);
  });

  it('rejects a non-postgres URL', () => {
    process.env.DATABASE_URL = 'https://example.com/db';
    expect(() => serverEnv()).toThrow(EnvError);
  });

  it('returns the url, package version and no commit locally', () => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/db';
    const env = serverEnv();
    expect(env.databaseUrl).toBe('postgresql://u:p@localhost:5432/db');
    expect(env.appVersion).toBe(packageJson.version);
    expect(env.commitSha).toBeNull();
  });

  it('reads the commit sha from the platform env vars', () => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/db';
    process.env.RAILWAY_GIT_COMMIT_SHA = 'abc123';
    expect(serverEnv().commitSha).toBe('abc123');
    delete process.env.RAILWAY_GIT_COMMIT_SHA;
    process.env.VERCEL_GIT_COMMIT_SHA = 'def456';
    expect(serverEnv().commitSha).toBe('def456');
  });

  it('requires mail config and APP_URL in production', () => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/db';
    vi.stubEnv('NODE_ENV', 'production');
    delete process.env.RESEND_API_KEY;
    delete process.env.MAIL_FROM;
    delete process.env.APP_URL;
    expect(() => serverEnv()).toThrow(/RESEND_API_KEY/);
    process.env.RESEND_API_KEY = 're_x';
    expect(() => serverEnv()).toThrow(/MAIL_FROM/);
    process.env.MAIL_FROM = 'Mo3dty <noreply@x>';
    expect(() => serverEnv()).toThrow(/APP_URL/);
    process.env.APP_URL = 'https://app.example';
    const env = serverEnv();
    expect(env.appUrl).toBe('https://app.example');
    expect(env.resendApiKey).toBe('re_x');
    expect(env.mailFrom).toBe('Mo3dty <noreply@x>');
  });

  it('keeps the localhost default and null mail config outside production', () => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/db';
    vi.stubEnv('NODE_ENV', 'test');
    delete process.env.APP_URL;
    delete process.env.RESEND_API_KEY;
    const env = serverEnv();
    expect(env.appUrl).toBe('http://localhost:3000');
    expect(env.resendApiKey).toBeNull();
  });
});
