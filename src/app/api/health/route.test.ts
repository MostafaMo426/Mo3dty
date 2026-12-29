// /api/health route: the handler is a thin shell — it returns the
// feature's report on success and funnels every failure through
// apiErrorResponse, so the error shape is identical for every route.
import { describe, expect, it, vi } from 'vitest';
import { GET } from './route';
import { getHealthReport } from '@/features/health/health';
import { ApiError } from '@/lib/api-error';

vi.mock('@/features/health/health', () => ({ getHealthReport: vi.fn() }));
// connection() only exists inside a real request scope; the unit test
// stubs it — the dynamic opt-out itself is covered by the build output.
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  connection: vi.fn(async () => {}),
}));

const health = vi.mocked(getHealthReport);

describe('GET /api/health', () => {
  it('answers 200 with the health report', async () => {
    health.mockResolvedValue({
      status: 'ok',
      version: '0.1.0',
      commit: 'abc123',
      database: 'up',
      schemaVersion: '20261228021629_init',
    });
    const res = await GET(new Request('http://localhost/api/health'));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      status: 'ok',
      version: '0.1.0',
      commit: 'abc123',
      database: 'up',
      schemaVersion: '20261228021629_init',
    });
  });

  it('returns the standard error shape when the feature throws ApiError', async () => {
    health.mockRejectedValue(
      new ApiError('service_unavailable', 503, 'apiErrors.serviceUnavailable'),
    );
    const res = await GET(new Request('http://localhost/api/health'));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error: {
        code: 'service_unavailable',
        message: 'apiErrors.serviceUnavailable',
        field: undefined,
        issues: undefined,
      },
    });
  });

  it('returns internal_error for an unexpected failure', async () => {
    health.mockRejectedValue(new Error('boom'));
    const res = await GET(new Request('http://localhost/api/health'));
    expect(res.status).toBe(500);
    expect((await res.json()).error.code).toBe('internal_error');
  });
});
