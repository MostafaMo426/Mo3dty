// Request context: anonymous without a session cookie, populated with
// session and role when the data layer resolves a token. The data seam
// is mocked — the lookup itself is covered in src/data/sessions.test.
import { describe, expect, it, vi } from 'vitest';
import { resolveRequestContext } from './request-context';
import { SESSION_COOKIE } from '@/lib/request-context';

const sessions = vi.hoisted(() => ({ findSessionByToken: vi.fn() }));
vi.mock('@/data/sessions', () => sessions);

function req(headers: Record<string, string> = {}, url = 'http://localhost/api/x') {
  return new Request(url, { headers });
}

describe('resolveRequestContext', () => {
  it('is anonymous with generated id and Arabic default when bare', async () => {
    const ctx = await resolveRequestContext(req());
    expect(ctx.session).toBeNull();
    expect(ctx.role).toBeNull();
    expect(ctx.locale).toBe('ar');
    expect(ctx.path).toBe('/api/x');
    expect(ctx.requestId).toMatch(/^[0-9a-f-]{36}$/);
    expect(sessions.findSessionByToken).not.toHaveBeenCalled();
  });

  it('honours inbound request id, locale cookie and query-free path', async () => {
    const ctx = await resolveRequestContext(
      req(
        { 'x-request-id': 'upstream-1', cookie: 'mo3dty-locale=en' },
        'http://localhost/api/x?token=secret',
      ),
    );
    expect(ctx.requestId).toBe('upstream-1');
    expect(ctx.locale).toBe('en');
    expect(ctx.path).toBe('/api/x');
  });

  it('resolves session and role from the session cookie', async () => {
    sessions.findSessionByToken.mockResolvedValue({
      userId: 'u-1',
      role: 'owner',
    });
    const ctx = await resolveRequestContext(
      req({ cookie: `${SESSION_COOKIE}=tok-123` }),
    );
    expect(sessions.findSessionByToken).toHaveBeenCalledWith('tok-123');
    expect(ctx.session).toEqual({ userId: 'u-1', role: 'owner' });
    expect(ctx.role).toBe('owner');
    sessions.findSessionByToken.mockReset();
  });

  it('stays anonymous when the token resolves to nothing', async () => {
    sessions.findSessionByToken.mockResolvedValue(null);
    const ctx = await resolveRequestContext(
      req({ cookie: `${SESSION_COOKIE}=expired-tok` }),
    );
    expect(ctx.session).toBeNull();
    expect(ctx.role).toBeNull();
    sessions.findSessionByToken.mockReset();
  });

  it('does not throw on a malformed percent-encoded session cookie', async () => {
    sessions.findSessionByToken.mockResolvedValue(null);
    const ctx = await resolveRequestContext(
      req({ cookie: `${SESSION_COOKIE}=%E0%A4%A` }),
    );
    // The raw value is passed through; it simply matches no session.
    expect(sessions.findSessionByToken).toHaveBeenCalledWith('%E0%A4%A');
    expect(ctx.session).toBeNull();
    expect(ctx.role).toBeNull();
    sessions.findSessionByToken.mockReset();
  });
});
