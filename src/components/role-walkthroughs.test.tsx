// @vitest-environment happy-dom
// RoleWalkthroughs: the role comes from the path — /owner is the owner
// side, /admin the admin side, /listings and /bookings the renter side —
// each tour auto-opens once per role and ?tour=<role> replays it.
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const nav = vi.hoisted(() => ({
  pathname: '/listings',
  params: new URLSearchParams(),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => nav.pathname,
  useSearchParams: () => nav.params,
}));

import { RoleWalkthroughs } from './role-walkthroughs';

const step = (n: string) => ({ title: `T-${n}`, body: `B-${n}` });
const labels = { skip: 'Skip', back: 'Back', next: 'Next', done: 'Done' };

// The tour opens on the first animation frame after mount.
const tick = () => new Promise((r) => setTimeout(r, 60));

function renderHost() {
  return render(
    <RoleWalkthroughs
      client={[step('c1'), step('c2')]}
      owner={[step('o1'), step('o2')]}
      admin={[step('a1'), step('a2')]}
      labels={labels}
    />,
  );
}

describe('RoleWalkthroughs', () => {
  beforeEach(() => {
    window.localStorage.clear();
    nav.pathname = '/listings';
    nav.params = new URLSearchParams();
  });

  it('auto-opens the renter tour on renter surfaces', async () => {
    renderHost();
    expect(await screen.findByText('T-c1')).toBeTruthy();
  });

  it('auto-opens the owner tour under /owner', async () => {
    nav.pathname = '/owner';
    renderHost();
    expect(await screen.findByText('T-o1')).toBeTruthy();
  });

  it('auto-opens the admin tour under /admin', async () => {
    nav.pathname = '/admin';
    renderHost();
    expect(await screen.findByText('T-a1')).toBeTruthy();
  });

  it('does not auto-open on surfaces outside a role', async () => {
    nav.pathname = '/';
    renderHost();
    await tick();
    expect(screen.queryByText('T-c1')).toBeNull();
  });

  it('does not auto-open where no step target exists', async () => {
    for (const path of ['/bookings/b1', '/owner/vehicles', '/listings/l1/book']) {
      nav.pathname = path;
      const { unmount } = renderHost();
      await tick();
      expect(screen.queryByText('T-c1')).toBeNull();
      expect(screen.queryByText('T-o1')).toBeNull();
      unmount();
    }
  });

  it('?tour=<role> replays that role from anywhere', async () => {
    nav.pathname = '/';
    nav.params = new URLSearchParams('tour=owner');
    renderHost();
    expect(await screen.findByText('T-o1')).toBeTruthy();
  });

  it('each role stays silent once finished', async () => {
    window.localStorage.setItem('mo3dty.tour.client', '1');
    renderHost();
    await tick();
    expect(screen.queryByText('T-c1')).toBeNull();
  });
});
