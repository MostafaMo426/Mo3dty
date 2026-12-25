// role-tour-event: the window event that replays a role walkthrough.
// RoleWalkthroughs listens for it and HelpButton dispatches it. It lives
// in a tiny module so the button does not pull the walkthrough host —
// and its next/navigation imports — into every screen that renders it.

export const ROLE_TOUR_EVENT = 'mo3dty:role-tour';

export type TourRole = 'client' | 'owner' | 'admin';
