// Tests for the locale proxy's precedence: an explicit locale prefix in
// the URL always wins; the remembered cookie decides only prefix-less
// paths; Arabic is the default when neither is present.
import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from './proxy';

const BASE = 'http://localhost:3000';

function req(path: string, cookie?: string): NextRequest {
  return new NextRequest(`${BASE}${path}`, {
    headers: cookie ? { cookie } : {},
  });
}

function location(res: Response): string {
  return res.headers.get('location') ?? '';
}

describe('explicit locale prefix wins over the cookie', () => {
  it('/ar/* redirects to the unprefixed path and stamps cookie=ar', () => {
    const res = proxy(req('/ar/design-system', 'mo3dty-locale=en'));
    expect(res.status).toBe(307);
    expect(location(res)).toContain('/design-system');
    expect(location(res)).not.toContain('/en');
    expect(res.headers.get('set-cookie')).toContain('mo3dty-locale=ar');
  });

  it('/en/* passes through as English and stamps cookie=en', () => {
    const res = proxy(req('/en/design-system', 'mo3dty-locale=ar'));
    expect(res.headers.get('x-middleware-next')).toBe('1');
    expect(location(res)).toBe('');
    expect(res.headers.get('set-cookie')).toContain('mo3dty-locale=en');
  });

  it('replaying the /ar redirect with its own cookie resolves Arabic', () => {
    // Follow the redirect the way a browser would: request the Location
    // with the Set-Cookie value the redirect just returned.
    const first = proxy(req('/ar/design-system', 'mo3dty-locale=en'));
    const target = new URL(location(first)).pathname;
    const setCookie = first.headers.get('set-cookie') ?? '';
    const pair = setCookie.split(';')[0];
    const replay = proxy(req(target, pair));
    expect(replay.headers.get('x-middleware-rewrite')).toContain('/ar/design-system');
    expect(location(replay)).toBe('');
  });
});

describe('the cookie decides only prefix-less paths', () => {
  it('cookie=en redirects /x to /en/x', () => {
    const res = proxy(req('/design-system', 'mo3dty-locale=en'));
    expect(res.status).toBe(307);
    expect(location(res)).toContain('/en/design-system');
  });

  it('cookie=ar rewrites /x to /ar/x', () => {
    const res = proxy(req('/design-system', 'mo3dty-locale=ar'));
    expect(res.headers.get('x-middleware-rewrite')).toContain('/ar/design-system');
  });
});

describe('Arabic is the default', () => {
  it('no cookie rewrites / to /ar', () => {
    const res = proxy(req('/'));
    expect(res.headers.get('x-middleware-rewrite')).toContain('/ar');
    expect(location(res)).toBe('');
  });

  it('/ar redirects to / and stamps cookie=ar', () => {
    const res = proxy(req('/ar', 'mo3dty-locale=en'));
    expect(res.status).toBe(307);
    expect(location(res)).toBe(`${BASE}/`);
    expect(res.headers.get('set-cookie')).toContain('mo3dty-locale=ar');
  });
});
