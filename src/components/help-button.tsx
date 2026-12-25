// HelpButton: the Help control inside a surface's own header or toolbar.
// It opens that surface's walkthrough by dispatching the
// 'mo3dty:role-tour' replay event — no navigation, no URL change and
// nothing written to storage (a tour's seen flag is still set only by
// Skip or Done, so pressing Help never silences or re-arms the
// first-visit auto-open).
//
// Honest limitation: until the back end and authentication exist there
// is no real role. The walkthrough host infers the role from the URL
// path (autoRoleForPath in role-walkthroughs.tsx), so this control
// opens the guide its surface owns, not the guide of the person using
// it. The real role arrives with authentication, and the control reads
// it then.
'use client';

import { Button } from './button';
import { ROLE_TOUR_EVENT, type TourRole } from './role-tour-event';
import styles from './help-button.module.css';

export interface HelpButtonProps {
  /** The walkthrough this surface owns — must match autoRoleForPath. */
  role: TourRole;
  /** Accessible name from the message files; it names the guide. */
  label: string;
}

export function HelpButton({ role, label }: HelpButtonProps) {
  return (
    <Button
      variant="secondary"
      className={styles.button}
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent(ROLE_TOUR_EVENT, { detail: { role } }),
        )
      }
    >
      {label}
    </Button>
  );
}
