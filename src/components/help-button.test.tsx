// @vitest-environment happy-dom
// HelpButton: each surface's control opens that surface's walkthrough
// at step one through the 'mo3dty:role-tour' replay event — no
// navigation, no URL change, nothing written to storage — and a second
// press after Escape reopens at step one. The header's Help entry is
// asserted at source level, same style as layout-suspense.test.ts.
import { readFileSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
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
import { HelpButton } from './help-button';
import type { TourRole } from './role-tour-event';

const labels = { skip: 'Skip', back: 'Back', next: 'Next', done: 'Done' };

// Steps carry a target that does not exist on the page, so the auto
// opener stays quiet and only an explicit replay can open the tour.
const stepsFor = (role: string) => [
  { title: `T-${role}1`, body: `B-${role}1`, target: 'absent-target' },
  { title: `T-${role}2`, body: `B-${role}2` },
];

const SURFACES: { path: string; role: TourRole; label: string }[] = [
  { path: '/listings', role: 'client', label: 'Help: renter guide' },
  { path: '/listings/lst_1', role: 'client', label: 'Help: renter guide' },
  { path: '/owner', role: 'owner', label: 'Help: owner guide' },
  { path: '/admin', role: 'admin', label: 'Help: admin guide' },
];

function renderSurface(path: string, role: TourRole, label: string) {
  nav.pathname = path;
  return render(
    <>
      <RoleWalkthroughs
        client={stepsFor('c')}
        owner={stepsFor('o')}
        admin={stepsFor('a')}
        labels={labels}
      />
      <HelpButton role={role} label={label} />
    </>,
  );
}

describe('HelpButton', () => {
  beforeEach(() => {
    window.localStorage.clear();
    nav.pathname = '/listings';
    nav.params = new URLSearchParams();
    window.history.replaceState(null, '', '/listings');
  });

  it.each(SURFACES)(
    'opens the $role walkthrough at step one on $path',
    async ({ path, role, label }) => {
      renderSurface(path, role, label);
      const hrefBefore = window.location.href;
      fireEvent.click(screen.getByRole('button', { name: label }));
      const prefix = { client: 'c', owner: 'o', admin: 'a' }[role];
      expect(await screen.findByText(`T-${prefix}1`)).toBeTruthy();
      // No navigation and no ?tour= param was added.
      expect(window.location.href).toBe(hrefBefore);
      // Opening help writes nothing to storage.
      for (const key of [
        'mo3dty.tour.client',
        'mo3dty.tour.owner',
        'mo3dty.tour.admin',
        'mo3dty.tour.first-visit',
      ]) {
        expect(window.localStorage.getItem(key)).toBeNull();
      }
    },
  );

  it('opens the right guide and not the others', async () => {
    renderSurface('/owner', 'owner', 'Help: owner guide');
    fireEvent.click(screen.getByRole('button', { name: 'Help: owner guide' }));
    expect(await screen.findByText('T-o1')).toBeTruthy();
    expect(screen.queryByText('T-c1')).toBeNull();
    expect(screen.queryByText('T-a1')).toBeNull();
  });

  it('reopens at step one on a second press after Escape', async () => {
    renderSurface('/admin', 'admin', 'Help: admin guide');
    const button = screen.getByRole('button', { name: 'Help: admin guide' });
    fireEvent.click(button);
    expect(await screen.findByText('T-a1')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    await screen.findByRole('button', { name: 'Help: admin guide' });
    expect(screen.queryByText('T-a1')).toBeNull();
    fireEvent.click(button);
    expect(await screen.findByText('T-a1')).toBeTruthy();
    expect(window.localStorage.getItem('mo3dty.tour.admin')).toBeNull();
  });

  it("the header's Help entry still opens the landing first-visit tour", () => {
    const headerSource = readFileSync('src/components/site-header.tsx', 'utf8');
    expect(headerSource).toContain('?tour=first');
    expect(headerSource).toContain('t("nav.help")');
  });
});
