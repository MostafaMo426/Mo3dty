// Health feature: a live ping produces the report; a dead database
// throws service_unavailable; a missing DATABASE_URL propagates the
// EnvError for the route to map to 503.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getHealthReport } from './health';
import { ApiError } from '@/lib/api-error';
import { EnvError } from '@/lib/env';
import { pingDatabase } from '@/data/database';

vi.mock('@/data/database', () => ({ pingDatabase: vi.fn() }));

const ping = vi.mocked(pingDatabase);
const ORIGINAL = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL };
  vi.clearAllMocks();
});

describe('getHealthReport', () => {
  it('returns the report when the database answers', async () => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/db';
    ping.mockResolvedValue(undefined);
    const report = await getHealthReport();
    expect(report.status).toBe('ok');
    expect(report.database).toBe('up');
    expect(report.version).toBeTruthy();
  });

  it('throws service_unavailable when the ping fails', async () => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/db';
    ping.mockRejectedValue(new Error('connection refused'));
    await expect(getHealthReport()).rejects.toMatchObject({
      name: 'ApiError',
      code: 'service_unavailable',
      status: 503,
    });
    await expect(getHealthReport()).rejects.toBeInstanceOf(ApiError);
  });

  it('propagates EnvError when DATABASE_URL is missing', async () => {
    delete process.env.DATABASE_URL;
    await expect(getHealthReport()).rejects.toBeInstanceOf(EnvError);
    expect(ping).not.toHaveBeenCalled();
  });
});
