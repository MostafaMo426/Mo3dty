// role-tour-event: the window events that replay a walkthrough in
// place. RoleWalkthroughs listens for ROLE_TOUR_EVENT and HelpButton
// dispatches it; the landing first-visit tour listens for
// FIRST_VISIT_TOUR_EVENT the same way. They live in a tiny module so
// the button does not pull the walkthrough hosts — and their
// next/navigation imports — into every screen that renders it.

export const ROLE_TOUR_EVENT = 'mo3dty:role-tour';
export const FIRST_VISIT_TOUR_EVENT = 'mo3dty:first-visit-tour';

export type TourRole = 'client' | 'owner' | 'admin';

/** Every walkthrough a HelpButton can open: the three role guides plus
    the landing first-visit tour. */
export type HelpTour = TourRole | 'first';

const EVENT_FOR: Record<HelpTour, string> = {
  client: ROLE_TOUR_EVENT,
  owner: ROLE_TOUR_EVENT,
  admin: ROLE_TOUR_EVENT,
  first: FIRST_VISIT_TOUR_EVENT,
};

export function helpTourEvent(tour: HelpTour): string {
  return EVENT_FOR[tour];
}
