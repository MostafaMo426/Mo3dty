// GET /api/health — the deploy and uptime probe. Reports the app
// version, commit and whether Postgres answers; every failure returns
// the one API error shape via apiErrorResponse. Always dynamic: the
// answer must reflect the live database, never a cached prerender.
import { connection } from 'next/server';
import { getHealthReport } from '@/features/health/health';
import { apiErrorResponse } from '@/lib/api-error';

export async function GET() {
  // cacheComponents: connection() opts the handler out of prerendering
  // so every probe hits the live database.
  await connection();
  try {
    return Response.json(await getHealthReport());
  } catch (error) {
    return apiErrorResponse(error);
  }
}
