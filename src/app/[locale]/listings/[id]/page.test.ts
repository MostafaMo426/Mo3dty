// Regression test for the listing detail route's render path: a missing
// listing must still throw Next's not-found if it ever reaches the page
// (the proxy normally answers 404 before this, but the page keeps the
// check as the safety net). The HTTP status itself is covered by the
// proxy tests in src/proxy.test.ts. `connection()` is stubbed because it
// only resolves inside a real Next.js request scope.
import { describe, expect, it, vi } from 'vitest';
import ListingPage from './page';

vi.mock('next/server', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/server')>();
  return { ...actual, connection: async () => {} };
});

function paramsFor(id: string) {
  return Promise.resolve({ locale: 'ar', id }) as never;
}

describe('listings/[id] page', () => {
  it('throws the not-found error for a listing that does not exist', async () => {
    const err = await ListingPage({
      params: paramsFor('does-not-exist'),
    } as never).then(
      () => null,
      (e: unknown) => e as { digest?: string },
    );
    expect(err).not.toBeNull();
    expect(err?.digest).toContain('NEXT_HTTP_ERROR_FALLBACK;404');
  });
});
