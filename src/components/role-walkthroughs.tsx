// RoleWalkthroughs: the per-role walkthrough host mounted once in the
// locale layout. The role comes from where the visitor is — /owner is
// the owner side, /admin the admin side, /listings and /bookings the
// renter side — so the tour is driven by the account context the page
// already knows. Each role's tour auto-opens once per browser
// (localStorage), never again on its own, and replays from the account
// menu (?tour=<role> links) or a 'mo3dty:role-tour' window event.
'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Walkthrough, type TourStep, type WalkthroughLabels } from './walkthrough';

export type TourRole = 'client' | 'owner' | 'admin';

export interface RoleWalkthroughsProps {
  client: TourStep[];
  owner: TourStep[];
  admin: TourStep[];
  labels: WalkthroughLabels;
}

const REPLAY_EVENT = 'mo3dty:role-tour';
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

  useEffect(() => {
    const onReplay = (event: Event) => {
      const role = (event as CustomEvent<{ role?: string }>).detail?.role;
      if (ROLES.includes(role as TourRole)) setEventRole(role as TourRole);
    };
    window.addEventListener(REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_EVENT, onReplay);
  }, []);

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

  return (
    <Walkthrough
      key={`${role}:${forced ? 'replay' : 'auto'}`}
      steps={steps}
      labels={labels}
      storageKey={`mo3dty.tour.${role}`}
      auto={forced === null && pathRole !== null}
      defaultOpen={forced !== null}
      replayEvent={REPLAY_EVENT}
    />
  );
}
