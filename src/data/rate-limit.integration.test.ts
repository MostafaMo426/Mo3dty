// Rate-limit counter against a real Postgres: the documented limit is
// the number of allowed attempts — a bucket created fresh must allow
// exactly `limit` hits and deny the next, with a positive retry hint.
// Runs only under the containerised runner (DATABASE_URL required).
import { afterAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { hitRateLimit } from './rate-limit';

if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile('.env.local');
  } catch {
    // Reported below.
  }
}
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set — run `npm test`.');
}

const prisma = new PrismaClient();
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const key = `rate-limit-it:${suffix}`;

afterAll(async () => {
  await prisma.rateLimitBucket.deleteMany({ where: { key } }).catch(() => {});
  await prisma.$disconnect();
});

describe('hitRateLimit (integration)', () => {
  it('allows exactly `limit` attempts then denies with a retry hint', async () => {
    const results = [];
    for (let i = 0; i < 5; i++) {
      results.push(await hitRateLimit(key, 3, 60_000));
    }
    expect(results.map((r) => r.allowed)).toEqual([true, true, true, false, false]);
    expect(results[3]?.retryAfterSeconds).toBeGreaterThan(0);
  }, 30_000);

  it('starts a fresh count after the window resets', async () => {
    const pastKey = `rate-limit-it:${suffix}:past`;
    try {
      // Seed an expired bucket, then hit it: the window restarts at 1.
      await prisma.rateLimitBucket.create({
        data: { key: pastKey, count: 99, resetAt: new Date(Date.now() - 1000) },
      });
      const first = await hitRateLimit(pastKey, 3, 60_000);
      expect(first.allowed).toBe(true);
      const bucket = await prisma.rateLimitBucket.findUniqueOrThrow({
        where: { key: pastKey },
      });
      expect(bucket.count).toBe(1);
    } finally {
      await prisma.rateLimitBucket.deleteMany({ where: { key: pastKey } });
    }
  }, 30_000);
});
