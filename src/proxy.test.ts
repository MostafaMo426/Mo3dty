// Tests for the locale proxy's precedence: an explicit locale prefix in
// the URL always wins; the remembered cookie decides only prefix-less
// paths; Arabic is the default when neither is present. Also covers the
// listing-detail existence check: a missing listing rewrites to the
// localized not-found route so the response is a real 404, never a
// streamed 200.
import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from './proxy';

// The data seam is stubbed at the feature boundary: 'real-1' exists and
// is public, every other id is missing.
vi.mock('@/features/market/market-data', () => ({
  listingIsPublic: vi.fn(async (id: string) => id === 'real-1'),
}));
vi.mock('@/features/booking/booking-data', () => ({
  clientBookingVisible: vi.fn(async (id: string) => id === 'booking-1'),
}));
vi.mock('@/features/owner/owner-data', () => ({
  ownerBookingVisible: vi.fn(async (id: string) => id === 'booking-1'),
}));

const BASE = 'http://localhost:3000';

function req(path: string, cookie?: string): NextRequest {
  return new NextRequest(`${BASE}${path}`, {
    headers: cookie ? { cookie } : {},
  });
}

function location(res: Response): string {
  return res.headers.get('location') ?? '';
}

function rewrite(res: Response): string {
  return res.headers.get('x-middleware-rewrite') ?? '';
}

describe('explicit locale prefix wins over the cookie', () => {
  it('/ar/* redirects to the unprefixed path and stamps cookie=ar', async () => {
    const res = await proxy(req('/ar/design-system', 'mo3dty-locale=en'));
    expect(res.status).toBe(307);
    expect(location(res)).toContain('/design-system');
    expect(location(res)).not.toContain('/en');
    expect(res.headers.get('set-cookie')).toContain('mo3dty-locale=ar');
  });

  it('/en/* passes through as English and stamps cookie=en', async () => {
    const res = await proxy(req('/en/design-system', 'mo3dty-locale=ar'));
    expect(res.headers.get('x-middleware-next')).toBe('1');
    expect(location(res)).toBe('');
    expect(res.headers.get('set-cookie')).toContain('mo3dty-locale=en');
  });

  it('replaying the /ar redirect with its own cookie resolves Arabic', async () => {
    // Follow the redirect the way a browser would: request the Location
    // with the Set-Cookie value the redirect just returned.
    const first = await proxy(req('/ar/design-system', 'mo3dty-locale=en'));
    const target = new URL(location(first)).pathname;
    const setCookie = first.headers.get('set-cookie') ?? '';
    const pair = setCookie.split(';')[0];
    const replay = await proxy(req(target, pair));
    expect(rewrite(replay)).toContain('/ar/design-system');
    expect(location(replay)).toBe('');
  });
});

describe('the cookie decides only prefix-less paths', () => {
  it('cookie=en redirects /x to /en/x', async () => {
    const res = await proxy(req('/design-system', 'mo3dty-locale=en'));
    expect(res.status).toBe(307);
    expect(location(res)).toContain('/en/design-system');
  });

  it('cookie=ar rewrites /x to /ar/x', async () => {
    const res = await proxy(req('/design-system', 'mo3dty-locale=ar'));
    expect(rewrite(res)).toContain('/ar/design-system');
  });
});

describe('Arabic is the default', () => {
  it('no cookie rewrites / to /ar', async () => {
    const res = await proxy(req('/'));
    expect(rewrite(res)).toContain('/ar');
    expect(location(res)).toBe('');
  });

  it('/ar redirects to / and stamps cookie=ar', async () => {
    const res = await proxy(req('/ar', 'mo3dty-locale=en'));
    expect(res.status).toBe(307);
    expect(location(res)).toBe(`${BASE}/`);
    expect(res.headers.get('set-cookie')).toContain('mo3dty-locale=ar');
  });
});

describe('listing detail existence is decided before rendering', () => {
  it('a missing listing rewrites to the Arabic not-found route', async () => {
    const res = await proxy(req('/listings/abc'));
    expect(rewrite(res)).toContain('/ar/__not-found__');
    expect(location(res)).toBe('');
  });

  it('/en/listings/<missing> rewrites to the English not-found route', async () => {
    const res = await proxy(req('/en/listings/abc'));
    expect(rewrite(res)).toContain('/en/__not-found__');
  });

  it('an en cookie sends a prefix-less miss to the English not-found', async () => {
    const res = await proxy(req('/listings/abc', 'mo3dty-locale=en'));
    expect(rewrite(res)).toContain('/en/__not-found__');
  });

  it('a public listing passes through to the normal locale flow', async () => {
    const res = await proxy(req('/listings/real-1'));
    expect(rewrite(res)).toContain('/ar/listings/real-1');
    expect(rewrite(res)).not.toContain('__not-found__');
  });

  it('/en/listings/<public> keeps the English pass-through', async () => {
    const res = await proxy(req('/en/listings/real-1'));
    expect(res.headers.get('x-middleware-next')).toBe('1');
    expect(res.headers.get('set-cookie')).toContain('mo3dty-locale=en');
  });

  it('the browse path is not treated as a listing id', async () => {
    const res = await proxy(req('/listings'));
    expect(rewrite(res)).toContain('/ar/listings');
    expect(rewrite(res)).not.toContain('__not-found__');
  });

  it.each([
    ['/listings/%zz', '/ar/__not-found__'],
    ['/en/listings/%', '/en/__not-found__'],
    ['/listings/%E0%A4%A', '/ar/__not-found__'],
  ])('a malformed id %s rewrites to not-found without throwing', async (path, target) => {
    const res = await proxy(req(path));
    expect(rewrite(res)).toContain(target);
  });

  it('the booking flow under a missing listing is also a real 404', async () => {
    const res = await proxy(req('/listings/abc/book'));
    expect(rewrite(res)).toContain('/ar/__not-found__');
  });

  it('a public listing book flow passes through', async () => {
    const res = await proxy(req('/listings/real-1/book'));
    expect(rewrite(res)).toContain('/ar/listings/real-1/book');
    expect(rewrite(res)).not.toContain('__not-found__');
  });
});

describe('booking detail existence is decided before rendering', () => {
  it.each([
    ['/bookings/abc', '/ar/__not-found__'],
    ['/en/bookings/abc', '/en/__not-found__'],
    ['/bookings/abc/confirmation', '/ar/__not-found__'],
    ['/owner/bookings/abc', '/ar/__not-found__'],
    ['/en/owner/bookings/abc', '/en/__not-found__'],
  ])('a missing booking %s rewrites to not-found', async (path, target) => {
    const res = await proxy(req(path));
    expect(rewrite(res)).toContain(target);
  });

  it('an existing client booking passes through', async () => {
    const res = await proxy(req('/bookings/booking-1'));
    expect(rewrite(res)).toContain('/ar/bookings/booking-1');
    expect(rewrite(res)).not.toContain('__not-found__');
  });

  it('an existing booking confirmation passes through', async () => {
    const res = await proxy(req('/bookings/booking-1/confirmation'));
    expect(rewrite(res)).toContain('/ar/bookings/booking-1/confirmation');
  });

  it('an existing owner booking passes through', async () => {
    const res = await proxy(req('/owner/bookings/booking-1'));
    expect(rewrite(res)).toContain('/ar/owner/bookings/booking-1');
  });
});
