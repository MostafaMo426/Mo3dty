// The apiRoute wrapper end to end: one request produces one structured
// log line, every failure exits through the standard error shape, the
// request id reaches both the log and the response header, and a body
// schema turns an invalid payload into field + reason — never a stack.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { apiRoute } from './api-route';
import { ApiError } from '@/lib/api-error';
import { REQUEST_ID_HEADER } from '@/lib/request-context';

vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  connection: vi.fn(async () => {}),
}));

const sessions = vi.hoisted(() => ({ findSessionByToken: vi.fn() }));
vi.mock('@/data/sessions', () => sessions);

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request('http://localhost/api/things?x=1', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function loggedLines(
  spy: ReturnType<typeof vi.spyOn>,
): Record<string, unknown>[] {
  return spy.mock.calls.map(
    (call: unknown[]) => JSON.parse(call[0] as string) as Record<string, unknown>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  sessions.findSessionByToken.mockReset();
});

describe('apiRoute', () => {
  it('returns the handler response, stamps x-request-id and logs once', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const GET = apiRoute(async () => Response.json({ ok: true }, { status: 200 }));
    const res = await GET(new Request('http://localhost/api/health'));
    expect(res.status).toBe(200);
    const requestId = res.headers.get(REQUEST_ID_HEADER);
    expect(requestId).toBeTruthy();
    const lines = loggedLines(log);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({
      event: 'api.request',
      requestId,
      method: 'GET',
      route: '/api/health',
      outcome: 'ok',
      status: 200,
    });
    expect(typeof lines[0]?.durationMs).toBe('number');
  });

  it('echoes a safe inbound request id into the log and header', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const GET = apiRoute(async () => new Response('ok'));
    const res = await GET(
      new Request('http://localhost/api/x', { headers: { 'x-request-id': 'edge-42' } }),
    );
    expect(res.headers.get(REQUEST_ID_HEADER)).toBe('edge-42');
    expect(loggedLines(log)[0]?.requestId).toBe('edge-42');
  });

  it('maps ApiError to the standard shape and logs client_error', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const GET = apiRoute(async () => {
      throw new ApiError('not_found', 404, 'apiErrors.notFound');
    });
    const res = await GET(new Request('http://localhost/api/missing'));
    expect(res.status).toBe(404);
    expect((await res.json()).error.code).toBe('not_found');
    expect(loggedLines(log)[0]).toMatchObject({ outcome: 'client_error', status: 404 });
  });

  it('turns an unexpected throw into internal_error, still one log line', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const GET = apiRoute(async () => {
      throw new Error('boom');
    });
    const res = await GET(new Request('http://localhost/api/x'));
    expect(res.status).toBe(500);
    expect((await res.json()).error.code).toBe('internal_error');
    expect(loggedLines(log)).toHaveLength(1);
    expect(loggedLines(log)[0]).toMatchObject({ outcome: 'server_error', status: 500 });
  });

  it('rejects an invalid body with field and issues before the handler runs', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const handler = vi.fn(async () => Response.json({}));
    const POST = apiRoute(handler, {
      body: z.object({ email: z.email(), nights: z.number().int() }),
    });
    const res = await POST(post({ email: 'nope', nights: 'x' }));
    expect(res.status).toBe(400);
    const body = (await res.json()) as {
      error: { code: string; field?: string; issues?: { field: string; reason: string }[] };
    };
    expect(body.error.code).toBe('validation_failed');
    expect(body.error.field).toBeTruthy();
    expect(body.error.issues?.length).toBeGreaterThan(0);
    expect(handler).not.toHaveBeenCalled();
    expect(loggedLines(log)[0]).toMatchObject({ outcome: 'client_error', status: 400 });
  });

  it('passes the validated body to the handler', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const schema = z.object({ nights: z.number().int().min(1) });
    const POST = apiRoute(
      async (_req, _ctx, body: z.output<typeof schema>) =>
        Response.json({ nights: body.nights }),
      { body: schema },
    );
    const res = await POST(post({ nights: 4 }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ nights: 4 });
  });
});
