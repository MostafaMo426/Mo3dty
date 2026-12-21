// AccountMenu: the header's account entry point. Signed out it opens a
// sheet with sign-in and sign-up actions; signed in it shows the user's
// name and the menu items the caller passes (profile, bookings, … land
// with the auth phase). Strings arrive via props — no text is hardcoded.
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Sheet } from './sheet';

export interface AccountMenuItem {
  href: string;
  label: string;
}

export interface AccountMenuLabels {
  /** Accessible name for the trigger button and the sheet heading. */
  title: string;
  /** Visible label when signed out. */
  trigger: string;
  signIn: string;
  signUp: string;
  signInHref: string;
  signUpHref: string;
  close: string;
}

export interface AccountMenuProps {
  /** Null while there is no session — the signed-out state. */
  user: { name: string } | null;
  items?: AccountMenuItem[];
  labels: AccountMenuLabels;
}

function PersonIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
    </svg>
  );
}

export function AccountMenu({ user, items = [], labels }: AccountMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="account-menu__trigger"
        aria-label={labels.title}
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <PersonIcon />
        <span>{user ? user.name : labels.trigger}</span>
      </button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={labels.title}
        closeLabel={labels.close}
      >
        {user ? (
          <>
            <p className="account-menu__name">{user.name}</p>
            <ul className="account-menu__list">
              {items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpen(false)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="account-menu__actions">
            <Link className="account-menu__action account-menu__action--primary" href={labels.signInHref}>
              {labels.signIn}
            </Link>
            <Link className="account-menu__action" href={labels.signUpHref}>
              {labels.signUp}
            </Link>
          </div>
        )}
      </Sheet>
    </>
  );
}
