// @vitest-environment happy-dom
// HelpButton: each surface's control opens that surface's walkthrough
// through its replay window event — no navigation, no URL change,
// nothing written to storage — landing on the first step whose target
// exists on the page, and a second press after Escape reopens at that
// step. The landing control opens the first-visit tour the same way,
// and the site nav no longer carries the design-system or Help links.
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
import { FirstVisitTour } from './first-visit-tour';
import { HelpButton } from './help-button';
import type { TourRole } from './role-tour-event';

const labels = { skip: 'Skip', back: 'Back', next: 'Next', done: 'Done' };

// Step targets mirror the real layout: the client tour spotlights the
// browse grid then the booking CTA; owner and admin tours spotlight
// their dashboard sections. Steps three and four carry no target.
const clientSteps = [
  { title: 'T-c1', body: 'B-c1', target: 'browse-grid' },
  { title: 'T-c2', body: 'B-c2', target: 'book-cta' },
  { title: 'T-c3', body: 'B-c3' },
  { title: 'T-c4', body: 'B-c4' },
];
const ownerSteps = [
  { title: 'T-o1', body: 'B-o1', target: 'earnings' },
  { title: 'T-o2', body: 'B-o2', target: 'listings' },
  { title: 'T-o3', body: 'B-o3', target: 'registry' },
  { title: 'T-o4', body: 'B-o4' },
];
const adminSteps = [
  { title: 'T-a1', body: 'B-a1', target: 'admin-online-now' },
  { title: 'T-a2', body: 'B-a2', target: 'admin-sections' },
  { title: 'T-a3', body: 'B-a3' },
  { title: 'T-a4', body: 'B-a4' },
];
const firstSteps = [
  { title: 'T-f1', body: 'B-f1', target: 'hero' },
  { title: 'T-f2', body: 'B-f2', target: 'featured' },
];

// The first targeted step of each tour — the auto-open guard checks it.
const FIRST_TARGET: Record<TourRole, string> = {
  client: 'browse-grid',
  owner: 'earnings',
  admin: 'admin-online-now',
};

const TOUR_KEYS = [
  'mo3dty.tour.client',
  'mo3dty.tour.owner',
  'mo3dty.tour.admin',
  'mo3dty.tour.first-visit',
];

interface Surface {
  path: string;
  tour: TourRole;
  label: string;
  /** [data-tour] targets present on the page. */
  targets: string[];
  /** Title of the step Help must land on. */
  landsOn: string;
}

const SURFACES: Surface[] = [
  {
    path: '/listings',
    tour: 'client',
    label: 'Help: renter guide',
    targets: ['browse-grid'],
    landsOn: 'T-c1',
  },
  {
    // A listing detail has the booking CTA but no browse grid, so Help
    // lands on the booking step, not the browse step.
    path: '/listings/lst_1',
    tour: 'client',
    label: 'Help: renter guide',
    targets: ['book-cta'],
    landsOn: 'T-c2',
  },
  {
    path: '/owner',
    tour: 'owner',
    label: 'Help: owner guide',
    targets: ['earnings', 'listings', 'registry'],
    landsOn: 'T-o1',
  },
  {
    path: '/admin',
    tour: 'admin',
    label: 'Help: admin guide',
    targets: ['admin-online-now', 'admin-sections'],
    landsOn: 'T-a1',
  },
];

// Where the first step's target exists, the tour would auto-open on
// mount and mask the Help press — mark that role seen first, exactly
// like a returning visitor. The listing detail has no browse grid, so
// its auto-open stays blocked and storage can be asserted fully empty.
function renderSurface({ path, tour, label, targets }: Surface) {
  nav.pathname = path;
  if (targets.includes(FIRST_TARGET[tour])) {
    window.localStorage.setItem(`mo3dty.tour.${tour}`, '1');
  }
  return render(
    <>
      {targets.map((target) => (
        <div key={target} data-tour={target} />
      ))}
      <RoleWalkthroughs
        client={clientSteps}
        owner={ownerSteps}
        admin={adminSteps}
        labels={labels}
      />
      <HelpButton tour={tour} label={label} />
    </>,
  );
}

function storageSnapshot() {
  return Object.fromEntries(TOUR_KEYS.map((key) => [key, window.localStorage.getItem(key)]));
}

// The tour opens on the first animation frame after mount.
const tick = () => new Promise((r) => setTimeout(r, 60));

describe('HelpButton', () => {
  beforeEach(() => {
    window.localStorage.clear();
    nav.pathname = '/listings';
    nav.params = new URLSearchParams();
    window.history.replaceState(null, '', '/listings');
  });

  it.each(SURFACES)(
    'opens the $tour walkthrough at its first present step on $path',
    async (surface) => {
      renderSurface(surface);
      const hrefBefore = window.location.href;
      const storageBefore = storageSnapshot();
      fireEvent.click(screen.getByRole('button', { name: surface.label }));
      expect(await screen.findByText(surface.landsOn)).toBeTruthy();
      // No navigation and no ?tour= param was added.
      expect(window.location.href).toBe(hrefBefore);
      // Opening help writes nothing to storage.
      expect(storageSnapshot()).toEqual(storageBefore);
    },
  );

  it('leaves every tour key unset when help opens the detail guide', async () => {
    renderSurface(SURFACES[1]);
    fireEvent.click(screen.getByRole('button', { name: 'Help: renter guide' }));
    expect(await screen.findByText('T-c2')).toBeTruthy();
    for (const key of TOUR_KEYS) {
      expect(window.localStorage.getItem(key)).toBeNull();
    }
  });

  it('opens the right guide and not the others', async () => {
    renderSurface(SURFACES[2]);
    fireEvent.click(screen.getByRole('button', { name: 'Help: owner guide' }));
    expect(await screen.findByText('T-o1')).toBeTruthy();
    expect(screen.queryByText('T-c1')).toBeNull();
    expect(screen.queryByText('T-a1')).toBeNull();
  });

  it('reopens at the same step on a second press after Escape', async () => {
    renderSurface(SURFACES[3]);
    const button = screen.getByRole('button', { name: 'Help: admin guide' });
    fireEvent.click(button);
    expect(await screen.findByText('T-a1')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    await tick();
    expect(screen.queryByText('T-a1')).toBeNull();
    fireEvent.click(button);
    expect(await screen.findByText('T-a1')).toBeTruthy();
    expect(storageSnapshot()['mo3dty.tour.admin']).toBe('1');
  });
});

describe('HelpButton on the landing page', () => {
  beforeEach(() => {
    window.localStorage.clear();
    nav.pathname = '/';
    nav.params = new URLSearchParams();
    window.history.replaceState(null, '', '/');
  });

  function renderLanding() {
    return render(
      <>
        <div data-tour="hero" />
        <div data-tour="featured" />
        <FirstVisitTour steps={firstSteps} labels={labels} />
        <HelpButton tour="first" label="Help: first-visit guide" />
      </>,
    );
  }

  it('opens the first-visit tour in place at step one', async () => {
    renderLanding();
    const hrefBefore = window.location.href;
    const storageBefore = storageSnapshot();
    fireEvent.click(screen.getByRole('button', { name: 'Help: first-visit guide' }));
    expect(await screen.findByText('T-f1')).toBeTruthy();
    expect(window.location.href).toBe(hrefBefore);
    expect(storageSnapshot()).toEqual(storageBefore);
  });

  it('Escape closes and a second press reopens at step one', async () => {
    renderLanding();
    const button = screen.getByRole('button', { name: 'Help: first-visit guide' });
    fireEvent.click(button);
    expect(await screen.findByText('T-f1')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    await tick();
    expect(screen.queryByText('T-f1')).toBeNull();
    fireEvent.click(button);
    expect(await screen.findByText('T-f1')).toBeTruthy();
    expect(window.localStorage.getItem('mo3dty.tour.first-visit')).toBeNull();
  });
});

describe('site nav', () => {
  it('no longer links the design system or the landing tour', () => {
    const headerSource = readFileSync('src/components/site-header.tsx', 'utf8');
    expect(headerSource).not.toContain('nav.designSystem');
    expect(headerSource).not.toContain('?tour=first');
    expect(headerSource).not.toContain('nav.help');
  });

  it('?tour=first still replays the first-visit tour', () => {
    const tourSource = readFileSync('src/components/first-visit-tour.tsx', 'utf8');
    expect(tourSource).toContain("'first'");
  });
});
