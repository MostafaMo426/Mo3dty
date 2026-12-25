// HelpButton: the Help control inside a surface's own header or toolbar.
// It opens that surface's walkthrough by dispatching the replay window
// event — no navigation, no URL change and nothing written to storage
// (a tour's seen flag is still set only by Skip or Done, so pressing
// Help never silences or re-arms an auto-open).
//
// Honest limitation: until the back end and authentication exist there
// is no real role. The role walkthrough host infers the role from the
// URL path (autoRoleForPath in role-walkthroughs.tsx), so a role Help
// control opens the guide its surface owns, not the guide of the person
// using it. The real role arrives with authentication, and the control
// reads it then. The 'first' tour is the landing first-visit guide,
// which belongs to the page itself, not to a role.
'use client';

import { Button } from './button';
import { helpTourEvent, type HelpTour } from './role-tour-event';

export interface HelpButtonProps {
  /** The walkthrough this surface owns: a role guide or 'first'. */
  tour: HelpTour;
  /** Accessible name from the message files; it names the guide. */
  label: string;
}

export function HelpButton({ tour, label }: HelpButtonProps) {
  return (
    <Button
      variant="secondary"
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent(helpTourEvent(tour), { detail: { tour } }),
        )
      }
    >
      {label}
    </Button>
  );
}
