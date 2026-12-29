// Health feature end to end (env -> real pingDatabase -> domain rule):
// the Prisma client is stubbed at its boundary so the real timeout race
// runs — a hanging ping must surface as the same 503 ApiError a refused
// connection produces, inside the bound, not Prisma's default timeout.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getHealthReport } from './health';
import { ApiError } from '@/lib/api-error';
import { EnvError } from '@/lib/env';

const state = vi.hoisted(() => ({ queryRaw: vi.fn() }));

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    $queryRaw = state.queryRaw;
  },
}));

const ORIGINAL = { ...process.env };

beforeEach(() => {
  process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/db';
});

afterEach(() => {
  process.env = { ...ORIGINAL };
  state.queryRaw.mockReset();
});

describe('getHealthReport', () => {
  it('returns the report when the database answers', async () => {
    state.queryRaw
      .mockResolvedValueOnce([{ '?column?': 1 }])
      .mockResolvedValueOnce([{ migration_name: '20261228021629_init' }]);
    const report = await getHealthReport();
    expect(report.status).toBe('ok');
    expect(report.database).toBe('up');
    expect(report.version).toBeTruthy();
    expect(report.schemaVersion).toBe('20261228021629_init');
  });

  it('throws service_unavailable when the ping is refused', async () => {
    state.queryRaw.mockRejectedValue(new Error('connection refused'));
    await expect(getHealthReport()).rejects.toMatchObject({
      name: 'ApiError',
      code: 'service_unavailable',
      status: 503,
    });
    await expect(getHealthReport()).rejects.toBeInstanceOf(ApiError);
  });

  it('throws 503 within the ping bound when the database hangs', async () => {
    state.queryRaw.mockReturnValue(new Promise(() => {}));
    const started = Date.now();
    const failure = await getHealthReport().catch((e: unknown) => e);
    const elapsed = Date.now() - started;
    expect(failure).toBeInstanceOf(ApiError);
    expect((failure as ApiError).status).toBe(503);
    expect((failure as ApiError).code).toBe('service_unavailable');
    // Bounded by the ~2s ping timeout — nowhere near Prisma's default.
    expect(elapsed).toBeGreaterThanOrEqual(1900);
    expect(elapsed).toBeLessThan(4000);
  }, 10000);

  it('propagates EnvError when DATABASE_URL is missing', async () => {
    delete process.env.DATABASE_URL;
    await expect(getHealthReport()).rejects.toBeInstanceOf(EnvError);
    expect(state.queryRaw).not.toHaveBeenCalled();
  });
});
