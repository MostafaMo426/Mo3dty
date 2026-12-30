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
  it('records every committed migration as applied', async () => {
    const rows = await query<{ migration_name: string; finished_at: Date | null }>(
      'SELECT migration_name, finished_at FROM "_prisma_migrations" ORDER BY migration_name',
    );
    // Every folder under prisma/migrations must appear exactly once,
    // finished — the chain reproduces the schema completely.
    const { readdirSync } = await import('node:fs');
    const { join } = await import('node:path');
    const expected = readdirSync(join(__dirname, '../../prisma/migrations'), {
      withFileTypes: true,
    })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    expect(rows.map((r) => r.migration_name)).toEqual(expected);
    expect(rows.every((r) => r.finished_at !== null)).toBe(true);
    expect(expected).toContain('20261228021629_init');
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
