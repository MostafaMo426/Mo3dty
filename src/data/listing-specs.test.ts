// Round-trip test for Listing.specs against a real Postgres: the column
// is Json NOT NULL DEFAULT '{}', so a listing must store and return its
// spec values intact and a listing created without specs must read back
// an empty object — never null. Runs only when DATABASE_URL is set
// (.env.local is loaded when present); task 2.4 moves DB-backed tests
// onto their own containerized database. Fixtures are created and
// deleted inside the test — nothing is left behind.
import { afterAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';

try {
  process.loadEnvFile('.env.local');
} catch {
  // No .env.local — DATABASE_URL may still come from the environment.
}

const prisma = new PrismaClient();
const hasDatabase = Boolean(process.env.DATABASE_URL);

const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const ownerId = `specs-owner-${suffix}`;
const typeId = `specs-type-${suffix}`;
const filledId = `specs-listing-filled-${suffix}`;
const emptyId = `specs-listing-empty-${suffix}`;

async function cleanup() {
  await prisma.listing.deleteMany({ where: { id: { in: [filledId, emptyId] } } });
  await prisma.equipmentType.deleteMany({ where: { id: typeId } });
  await prisma.user.deleteMany({ where: { id: ownerId } });
}

afterAll(async () => {
  if (hasDatabase) await cleanup().catch(() => {});
  await prisma.$disconnect();
});

describe.skipIf(!hasDatabase)('Listing.specs storage', () => {
  it('round-trips a non-empty specs object intact', async () => {
    await cleanup();
    await prisma.user.create({
      data: { id: ownerId, name: 'Specs Owner', email: `specs-${suffix}@test.local`, role: 'owner' },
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

  it('defaults specs to an empty object, never null', async () => {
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
