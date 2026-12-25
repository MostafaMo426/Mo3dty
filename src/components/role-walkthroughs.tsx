// RoleWalkthroughs: the per-role walkthrough host mounted once in the
// locale layout. The role comes from where the visitor is — /owner is
// the owner side, /admin the admin side, /listings and /bookings the
// renter side — so the tour is driven by the account context the page
// already knows. Each role's tour auto-opens once per browser
// (localStorage), never again on its own, and replays from the account
// menu (?tour=<role> links) or a 'mo3dty:role-tour' window event.
'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Walkthrough, type TourStep, type WalkthroughLabels } from './walkthrough';
import { ROLE_TOUR_EVENT, type TourRole } from './role-tour-event';

export type { TourRole } from './role-tour-event';

export interface RoleWalkthroughsProps {
  client: TourStep[];
  owner: TourStep[];
  admin: TourStep[];
  labels: WalkthroughLabels;
}

const ROLES: TourRole[] = ['client', 'owner', 'admin'];

// The tour only auto-opens on the surface that owns its step targets:
// the owner and admin dashboards, the listings index and a listing
// detail (its booking CTA). Booking detail, the booking flow and every
// other page stay quiet — their steps would spotlight nothing.
function autoRoleForPath(pathname: string): TourRole | null {
  if (/\/owner\/?$/.test(pathname)) return 'owner';
  if (/\/admin\/?$/.test(pathname)) return 'admin';
  if (/\/listings(\/[^/]+)?$/.test(pathname) && !pathname.includes('/book')) {
    return 'client';
  }
  return null;
}

export function RoleWalkthroughs({ client, owner, admin, labels }: RoleWalkthroughsProps) {
  const pathname = usePathname();
  const params = useSearchParams();
  const [eventRole, setEventRole] = useState<TourRole | null>(null);

  // ?tour=<role> replays that role's walkthrough from anywhere; strip it
  // once read so a refresh does not reopen the tour. The param is latched
  // into state first: stripping it re-renders with paramRole null, and
  // without the latch the tour would remount straight back into auto
  // mode — which the target guard may refuse, killing the replay.
  const param = params.get('tour');
  const paramRole = ROLES.includes(param as TourRole) ? (param as TourRole) : null;
  // Latch the replay param during render (React's adjust-state pattern):
  // stripping the param re-renders with paramRole null, and without the
  // latch the tour would remount straight back into auto mode — which
  // the first-target guard may refuse, killing the replay.
  const [latched, setLatched] = useState<{ role: TourRole; path: string } | null>(null);
  if (
    paramRole &&
    (latched?.role !== paramRole || latched.path !== pathname)
  ) {
    setLatched({ role: paramRole, path: pathname });
  }
  useEffect(() => {
    if (paramRole) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [paramRole]);

  const pathRole = autoRoleForPath(pathname);
  const latchedRole =
    latched && latched.path === pathname ? latched.role : null;
  const forced = paramRole ?? eventRole ?? latchedRole;
  const role: TourRole = forced ?? pathRole ?? 'client';
  const steps = role === 'owner' ? owner : role === 'admin' ? admin : client;

  // The mounted Walkthrough reopens itself on ROLE_TOUR_EVENT at step
  // one on every dispatch, so a replay for the role already on screen
  // needs nothing from the host. Latching it into `forced` anyway would
  // pin the replay state forever: a second Help press would go dead and
  // the forced role would leak onto surfaces that own another guide.
  // Only a replay for a different role makes the host switch steps.
  const roleRef = useRef(role);
  useEffect(() => {
    roleRef.current = role;
  }, [role]);
  useEffect(() => {
    const onReplay = (event: Event) => {
      const next = (event as CustomEvent<{ role?: string }>).detail?.role;
      if (ROLES.includes(next as TourRole) && next !== roleRef.current) {
        setEventRole(next as TourRole);
      }
    };
    window.addEventListener(ROLE_TOUR_EVENT, onReplay);
    return () => window.removeEventListener(ROLE_TOUR_EVENT, onReplay);
  }, []);

  return (
    <Walkthrough
      key={`${role}:${forced ? 'replay' : 'auto'}`}
      steps={steps}
      labels={labels}
      storageKey={`mo3dty.tour.${role}`}
      auto={forced === null && pathRole !== null}
      defaultOpen={forced !== null}
      replayEvent={ROLE_TOUR_EVENT}
    />
  );
}
