// Health feature: assembles the /api/health report — validated
// environment, a real Postgres ping through the data layer, and the
// domain rule that shapes the result. A missing env var or an
// unreachable database fails loudly as a service_unavailable ApiError
// so the route answers 503 in the standard error shape.
import { pingDatabase } from '@/data/database';
import { latestMigrationName } from '@/data/migrations';
import { ApiError } from '@/lib/api-error';
import { serverEnv } from '@/lib/env';
import { buildHealthReport, type HealthReport } from '@/domain/rules/health';

export async function getHealthReport(): Promise<HealthReport> {
  const env = serverEnv();
  const databaseUp = await pingDatabase().then(
    () => true,
    () => false,
  );
  if (!databaseUp) {
    throw new ApiError('service_unavailable', 503, 'apiErrors.serviceUnavailable');
  }
  return buildHealthReport({
    version: env.appVersion,
    commit: env.commitSha,
    databaseUp,
    schemaVersion: await latestMigrationName(),
  });
}
