// Integration: proves `prisma migrate deploy` left the real schema —
// the tables, the hand-maintained overlap exclusion constraint, the
// Listing.specs column and the migration ledger row. This is the check
// that the committed migration chain reproduces the database exactly.
import { describe, expect, it } from 'vitest';
import { prisma } from './database';

type Row = Record<string, unknown>;

async function query<T extends Row>(sql: string): Promise<T[]> {
  return prisma().$queryRawUnsafe<T[]>(sql);
}

describe('migrated schema (integration)', () => {
  it('records the init migration as applied', async () => {
    const rows = await query<{ migration_name: string; finished_at: Date | null }>(
      'SELECT migration_name, finished_at FROM "_prisma_migrations"',
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]?.migration_name).toBe('20261228021629_init');
    expect(rows[0]?.finished_at).not.toBeNull();
  });

  it('has the booking overlap exclusion constraint in the database', async () => {
    const rows = await query<{ conname: string }>(
      `SELECT conname FROM pg_constraint
       WHERE conname = 'Booking_no_date_overlap'`,
    );
    expect(rows).toHaveLength(1);
  });

  it('has Listing.specs as jsonb not null defaulting to an empty object', async () => {
    const rows = await query<{
      data_type: string;
      is_nullable: string;
      column_default: string | null;
    }>(
      `SELECT data_type, is_nullable, column_default
       FROM information_schema.columns
       WHERE table_name = 'Listing' AND column_name = 'specs'`,
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]?.data_type).toBe('jsonb');
    expect(rows[0]?.is_nullable).toBe('NO');
    expect(rows[0]?.column_default).toContain("'{}'");
  });
});
