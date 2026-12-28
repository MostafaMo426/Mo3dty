// Database ping: resolves when Postgres answers, rejects on a query
// error, and — the health-check requirement — a wedged database cannot
// hold the request open: the ping races a timeout (2s by default) and
// rejects instead of waiting for Prisma's connect timeout.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { pingDatabase } from './database';

const state = vi.hoisted(() => ({ queryRaw: vi.fn() }));

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    $queryRaw = state.queryRaw;
  },
}));

beforeEach(() => {
  state.queryRaw.mockReset();
});

describe('pingDatabase', () => {
  it('resolves when Postgres answers SELECT 1', async () => {
    state.queryRaw.mockResolvedValue([{ '?column?': 1 }]);
    await expect(pingDatabase()).resolves.toBeUndefined();
    expect(state.queryRaw).toHaveBeenCalledTimes(1);
  });

  it('rejects when the query fails', async () => {
    state.queryRaw.mockRejectedValue(new Error('connection refused'));
    await expect(pingDatabase()).rejects.toThrow('connection refused');
  });

  it('rejects a hanging ping within the timeout instead of waiting', async () => {
    state.queryRaw.mockReturnValue(new Promise(() => {}));
    const started = Date.now();
    await expect(pingDatabase(50)).rejects.toThrow(/timed out/);
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it('uses a two-second bound by default', async () => {
    state.queryRaw.mockReturnValue(new Promise(() => {}));
    const started = Date.now();
    await expect(pingDatabase()).rejects.toThrow(/timed out/);
    const elapsed = Date.now() - started;
    expect(elapsed).toBeGreaterThanOrEqual(1900);
    expect(elapsed).toBeLessThan(4000);
  });
});
