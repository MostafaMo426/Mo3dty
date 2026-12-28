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

/** Liveness probe: resolves when Postgres answers SELECT 1. */
export async function pingDatabase(): Promise<void> {
  await client().$queryRaw`SELECT 1`;
}
