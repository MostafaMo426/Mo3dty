// Structured log contract: one JSON line per request carrying the
// request id, method, route, locale, role, outcome, status and
// duration — and provably no personal data keys.
import { describe, expect, it, vi } from 'vitest';
import { apiLogEntry, logApiRequest, outcomeForStatus } from './api-log';
import type { RequestContext } from './request-context';

const ctx: RequestContext = {
  requestId: 'req-1',
  locale: 'ar',
  path: '/api/bookings',
  session: { userId: 'u-secret', role: 'client' },
  role: 'client',
};

describe('outcomeForStatus', () => {
  it('classifies 2xx/3xx ok, 4xx client_error, 5xx server_error', () => {
    expect(outcomeForStatus(200)).toBe('ok');
    expect(outcomeForStatus(302)).toBe('ok');
    expect(outcomeForStatus(400)).toBe('client_error');
    expect(outcomeForStatus(404)).toBe('client_error');
    expect(outcomeForStatus(500)).toBe('server_error');
    expect(outcomeForStatus(503)).toBe('server_error');
  });
});

describe('apiLogEntry + logApiRequest', () => {
  it('builds an entry with role but never the user id', () => {
    const entry = apiLogEntry(ctx, 'req-1', 'POST', 201, 12.345, '/api/bookings');
    expect(entry).toEqual({
      requestId: 'req-1',
      method: 'POST',
      route: '/api/bookings',
      locale: 'ar',
      role: 'client',
      outcome: 'ok',
      status: 201,
      durationMs: 12.345,
    });
    expect(JSON.stringify(entry)).not.toContain('u-secret');
  });

  it('logs anonymous when there is no session', () => {
    const anon = { ...ctx, session: null, role: null };
    expect(apiLogEntry(anon, 'req-2', 'GET', 200, 1, '/api/x').role).toBe('anonymous');
  });

  it('still produces a complete line when the context never resolved', () => {
    const entry = apiLogEntry(null, 'req-3', 'GET', 500, 4.5, '/api/health');
    expect(entry).toEqual({
      requestId: 'req-3',
      method: 'GET',
      route: '/api/health',
      locale: 'ar',
      role: 'anonymous',
      outcome: 'server_error',
      status: 500,
      durationMs: 4.5,
    });
  });

  it('emits exactly one parseable JSON line', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    logApiRequest(apiLogEntry(ctx, 'req-1', 'GET', 500, 3.21, '/api/bookings'));
    expect(spy).toHaveBeenCalledTimes(1);
    const line = spy.mock.calls[0]?.[0] as string;
    const parsed = JSON.parse(line) as Record<string, unknown>;
    expect(parsed.event).toBe('api.request');
    expect(parsed.requestId).toBe('req-1');
    expect(parsed.outcome).toBe('server_error');
    expect(typeof parsed.ts).toBe('string');
    spy.mockRestore();
  });
});
