// GET /api/health — the deploy and uptime probe. The route is a thin
// shell over the apiRoute wrapper: the wrapper owns the request
// context, error shape and the single log line; the feature owns the
// report. Always dynamic — the wrapper's connection() keeps every
// probe hitting the live database, never a cached prerender.
import { getHealthReport } from '@/features/health/health';
import { apiRoute } from '@/features/api/api-route';

export const GET = apiRoute(async () => Response.json(await getHealthReport()));
