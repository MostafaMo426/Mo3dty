// Server env validation: DATABASE_URL is required and must be a
// postgres URL; the app version comes from package.json and the commit
// from the platform's env vars when present.
import { afterEach, describe, expect, it } from 'vitest';
import { EnvError, serverEnv } from './env';
import packageJson from '../../package.json';

const ORIGINAL = { ...process.env };

afterEach(() => {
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
});
