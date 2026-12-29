// Migration metadata: which schema version the database actually has
// applied. The health report surfaces it so a deploy can be verified
// without shell access — "the endpoint answers" is not enough when the
// migrations may not have run.
import { prisma } from './database';

/** Name of the most recently applied migration, or null when the
 *  database has never been migrated (or the ledger table is absent). */
export async function latestMigrationName(): Promise<string | null> {
  try {
    const rows = await prisma().$queryRaw<{ migration_name: string }[]>`
      SELECT migration_name
      FROM "_prisma_migrations"
      WHERE finished_at IS NOT NULL
      ORDER BY finished_at DESC
      LIMIT 1
    `;
    return rows[0]?.migration_name ?? null;
  } catch {
    return null;
  }
}
