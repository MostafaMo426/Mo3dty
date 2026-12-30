// Integration: GET /api/health against a real migrated Postgres —
// the full wrapper path (context, error funnel, request-id header,
// one log line) with a live database ping. Only connection() is
// stubbed; it is the prerender opt-out that has no meaning outside a
// real Next.js request scope. Runs only under
// vitest.integration.config.mts with DATABASE_URL set.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { setTimeout as delay } from 'node:timers/promises';
import { GET } from './route';
import { getHealthReport } from '@/features/health/health';
import { REQUEST_ID_HEADER } from '@/lib/request-context';

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  connection: vi.fn(async () => {}),
}));

afterEach(() => vi.restoreAllMocks());

beforeAll(async () => {
  // Warm the connection pool through the real feature path: the ping's
  // 2s bound measures a live query, and a cold Prisma connect to a
  // fresh container can exceed it — that would flake the test, not
  // the product. Retry until the pool is warm (bounded).
  for (let attempt = 0; attempt < 10; attempt += 1) {
    try {
      await getHealthReport();
      return;
    } catch {
      await delay(500);
    }
  }
});

describe('GET /api/health (integration)', () => {
  it('answers 200 with the report, request id and one log line', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const res = await GET(
      new Request('http://localhost/api/health', {
        headers: { 'x-request-id': 'it-health-1' },
      }),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get(REQUEST_ID_HEADER)).toBe('it-health-1');
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.status).toBe('ok');
    expect(body.database).toBe('up');
    // The latest applied migration equals the newest folder under
    // prisma/migrations — the deploy check the README documents.
    const { readdirSync } = await import('node:fs');
    const { join } = await import('node:path');
    const latest = readdirSync(join(__dirname, '../../../../prisma/migrations'), {
      withFileTypes: true,
    })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
      .at(-1);
    expect(body.schemaVersion).toBe(latest);
    expect(typeof body.version).toBe('string');

    const lines = log.mock.calls
      .map((call: unknown[]) => JSON.parse(call[0] as string) as Record<string, unknown>)
      .filter((line) => line.event === 'api.request');
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({
      requestId: 'it-health-1',
      route: '/api/health',
      outcome: 'ok',
      status: 200,
    });
  });
});
