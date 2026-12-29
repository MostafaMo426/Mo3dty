// Health report rule: turns raw dependency checks into the report the
// /api/health route returns. Pure and framework-free so the mapping is
// unit-testable; the feature gathers the inputs, this decides the shape.

export type DatabaseState = 'up' | 'down';

export interface HealthReport {
  status: 'ok' | 'unhealthy';
  /** package.json version. */
  version: string;
  /** Deploy commit when the platform provides one. */
  commit: string | null;
  database: DatabaseState;
  /** Latest applied migration name; null when unmigrated or unknown. */
  schemaVersion: string | null;
}

export function buildHealthReport(input: {
  version: string;
  commit: string | null;
  databaseUp: boolean;
  schemaVersion: string | null;
}): HealthReport {
  return {
    status: input.databaseUp ? 'ok' : 'unhealthy',
    version: input.version,
    commit: input.commit,
    database: input.databaseUp ? 'up' : 'down',
    schemaVersion: input.schemaVersion,
  };
}
