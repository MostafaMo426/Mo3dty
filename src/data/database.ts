// Database access: the only module that constructs the Prisma client.
// One lazily-created singleton survives dev hot reloads via globalThis;
// every data function in this layer uses it. Functions here take plain
// arguments and return plain results — Prisma types never leave data/.
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function client(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient();
  }
  return globalForPrisma.prisma;
}

/** The one shared client for every data-layer module — the singleton
 *  survives dev hot reloads; callers never construct their own. */
export function prisma(): PrismaClient {
  return client();
}

/** Liveness probe bound: a wedged database must not hold a request. */
const PING_TIMEOUT_MS = 2000;

/**
 * Liveness probe: resolves when Postgres answers SELECT 1, rejects on a
 * query error, and rejects after timeoutMs when the database accepts
 * but never answers — Promise.race keeps the loser's handlers attached
 * so a late rejection is never unhandled.
 */
export async function pingDatabase(timeoutMs = PING_TIMEOUT_MS): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timedOut = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`database ping timed out after ${timeoutMs}ms`)),
      timeoutMs,
    );
  });
  try {
    await Promise.race([client().$queryRaw`SELECT 1`, timedOut]);
  } finally {
    clearTimeout(timer);
  }
}
