// Tests for the pure request helpers: request id honouring and
// generation, the cookie reader, locale resolution and the
// query-stripped path used in log lines.
import { describe, expect, it } from 'vitest';
import {
  readCookie,
  requestPath,
  resolveRequestId,
  resolveRequestLocale,
  SESSION_COOKIE,
} from './request-context';

function req(url = 'http://localhost/api/health', headers: Record<string, string> = {}) {
  return new Request(url, { headers });
}

describe('resolveRequestId', () => {
  it('honours a safe inbound x-request-id', () => {
    expect(resolveRequestId(req('http://x/', { 'x-request-id': 'trace-abc_123' }))).toBe(
      'trace-abc_123',
    );
  });

  it('generates a uuid when the header is missing', () => {
    expect(resolveRequestId(req())).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('generates a uuid when the header is not log-safe', () => {
    expect(
      resolveRequestId(req('http://x/', { 'x-request-id': 'bad id with spaces!' })),
    ).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe('readCookie', () => {
  it('returns the named cookie value', () => {
    const r = req('http://x/', { cookie: 'a=1; mo3dty-locale=en; b=2' });
    expect(readCookie(r, 'mo3dty-locale')).toBe('en');
  });

  it('returns null when absent or header missing', () => {
    expect(readCookie(req('http://x/', { cookie: 'a=1' }), 'mo3dty-locale')).toBeNull();
    expect(readCookie(req(), SESSION_COOKIE)).toBeNull();
  });

  it('falls back to the raw value on bad percent-encoding', () => {
    const r = req('http://x/', { cookie: `${SESSION_COOKIE}=%E0%A4%A` });
    expect(readCookie(r, SESSION_COOKIE)).toBe('%E0%A4%A');
  });
});

describe('resolveRequestLocale', () => {
  it('reads the remembered locale cookie', () => {
    const r = req('http://x/', { cookie: 'mo3dty-locale=en' });
    expect(resolveRequestLocale(r)).toBe('en');
  });

  it('defaults to Arabic — the site default — when absent or invalid', () => {
    expect(resolveRequestLocale(req())).toBe('ar');
    const bad = req('http://x/', { cookie: 'mo3dty-locale=fr' });
    expect(resolveRequestLocale(bad)).toBe('ar');
  });
});

describe('requestPath', () => {
  it('returns the pathname without the query string', () => {
    expect(requestPath(req('http://localhost/api/bookings?client=secret@mail.com'))).toBe(
      '/api/bookings',
    );
  });
});
