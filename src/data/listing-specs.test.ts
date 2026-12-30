// Round-trip test for Listing.specs against a real Postgres: the column
// is Json NOT NULL DEFAULT '{}', so a listing must store and return its
// spec values intact and a listing created without specs must read back
// an empty object — never null. `npm test` starts the test database
// (scripts/test-with-db.mjs) and sets DATABASE_URL, so this file always
// runs against the migrated schema — it fails loudly rather than
// skipping when the variable is absent. Fixtures are created in
// beforeAll and deleted in afterAll — nothing is left behind.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';

if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile('.env.local');
  } catch {
    // No .env.local — the check below reports the missing variable.
  }
}
if (!process.env.DATABASE_URL) {
  throw new Error(
    'DATABASE_URL is not set — run `npm test` (it starts the test ' +
      'database) or point MO3DTY_TEST_DATABASE_URL at a Postgres.',
  );
}

const prisma = new PrismaClient();

const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const ownerId = `specs-owner-${suffix}`;
const typeId = `specs-type-${suffix}`;
const filledId = `specs-listing-filled-${suffix}`;
const emptyId = `specs-listing-empty-${suffix}`;

// A fresh container's first queries pay the whole connect cost and can
// exceed the default 5s test timeout on a loaded machine.
const DB_TEST_TIMEOUT = 30_000;

async function cleanup() {
  await prisma.listing.deleteMany({ where: { id: { in: [filledId, emptyId] } } });
  await prisma.equipmentType.deleteMany({ where: { id: typeId } });
  await prisma.user.deleteMany({ where: { id: ownerId } });
}

beforeAll(async () => {
  await cleanup();
  // Warm the connection pool before the timed tests start.
  await prisma.$queryRaw`SELECT 1`;
  await prisma.user.create({
    data: { id: ownerId, name: 'Specs Owner', email: `specs-${suffix}@test.local`, role: 'owner', passwordHash: 'test-only' },
  });
  await prisma.equipmentType.create({
    data: {
      id: typeId,
      slug: `specs-type-${suffix}`,
      nameAr: 'حفار',
      nameEn: 'Excavator',
      descriptionAr: '',
      descriptionEn: '',
      specFields: [{ key: 'bucket', label: 'Bucket', unit: 'm3', required: true }],
    },
  });
}, DB_TEST_TIMEOUT);

afterAll(async () => {
  await cleanup().catch(() => {});
  await prisma.$disconnect();
});

describe('Listing.specs storage', () => {
  it('round-trips a non-empty specs object intact', { timeout: DB_TEST_TIMEOUT }, async () => {
    const specs = { bucket: '1.2', operatingWeight: '22 t' };
    await prisma.listing.create({
      data: {
        id: filledId,
        ownerId,
        typeId,
        title: 'CAT 320',
        description: '',
        city: 'Cairo',
        pricePerDayMinor: 500_000,
        status: 'approved',
        specs,
      },
    });

    const row = await prisma.listing.findUniqueOrThrow({ where: { id: filledId } });
    expect(row.specs).toEqual(specs);
    expect(row.specs).not.toBeNull();
  });

  it('defaults specs to an empty object, never null', { timeout: DB_TEST_TIMEOUT }, async () => {
    await prisma.listing.create({
      data: {
        id: emptyId,
        ownerId,
        typeId,
        title: 'CAT 330',
        description: '',
        city: 'Cairo',
        pricePerDayMinor: 600_000,
        status: 'draft',
      },
    });

    const row = await prisma.listing.findUniqueOrThrow({ where: { id: emptyId } });
    expect(row.specs).toEqual({});
  });
});
