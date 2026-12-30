// Fixed-window rate limiting on a Postgres counter table. One bucket
// per key ('confirm-resend:email:x@y', 'login:ip:1.2.3.4'); the window
// resets when resetAt passes. hitRateLimit counts the attempt and
// reports whether it is still allowed plus the seconds until the
// window resets — callers answer 429 with that retry hint.
import { prisma } from './database';

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the current window resets; 0 when allowed with
   *  room to spare is not meaningful — callers only read it on deny. */
  retryAfterSeconds: number;
}

/** Count one attempt against key. limit is the max attempts per
 *  windowMs window. */
export async function hitRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const now = new Date();
  const windowEnd = new Date(now.getTime() + windowMs);
  // New buckets start at 0 and every attempt — including the first —
  // goes through the increment below, so `limit` means `limit` attempts.
  await prisma().rateLimitBucket.upsert({
    where: { key },
    create: { key, count: 0, resetAt: windowEnd },
    update: {},
  });
  const bucket = await prisma().rateLimitBucket.findUniqueOrThrow({
    where: { key },
  });
  let count: number;
  let resetAt: Date;
  if (bucket.resetAt <= now) {
    // Window elapsed: restart the count. updateMany guards the reset so
    // a racing hit cannot double-count the boundary.
    const restarted = await prisma().rateLimitBucket.updateMany({
      where: { key, resetAt: bucket.resetAt },
      data: { count: 1, resetAt: windowEnd },
    });
    if (restarted.count === 0) {
      // Another request already restarted the window — count this hit
      // inside the new window instead.
      const bumped = await prisma().rateLimitBucket.update({
        where: { key },
        data: { count: { increment: 1 } },
      });
      count = bumped.count;
      resetAt = bumped.resetAt;
    } else {
      count = 1;
      resetAt = windowEnd;
    }
  } else {
    const bumped = await prisma().rateLimitBucket.update({
      where: { key },
      data: { count: { increment: 1 } },
    });
    count = bumped.count;
    resetAt = bumped.resetAt;
  }
  const allowed = count <= limit;
  return {
    allowed,
    retryAfterSeconds: allowed
      ? 0
      : Math.max(1, Math.ceil((resetAt.getTime() - now.getTime()) / 1000)),
  };
}
