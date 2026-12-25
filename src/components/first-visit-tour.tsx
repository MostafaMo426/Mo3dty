// FirstVisitTour: the guided first-visit explainer over the landing
// page — skippable, and it never opens on its own once finished. It no
// longer auto-runs: the full-screen FirstVisitIntro is what a new
// visitor meets first, and this tour stays reachable through the help
// link's ?tour=first replay, which writes nothing until Skip or Done.
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FIRST_VISIT_TOUR_EVENT } from './role-tour-event';
import { Walkthrough, type TourStep, type WalkthroughLabels } from './walkthrough';

const STORAGE_KEY = 'mo3dty.tour.first-visit';

export interface FirstVisitTourProps {
  steps: TourStep[];
  labels: WalkthroughLabels;
}

export function FirstVisitTour({ steps, labels }: FirstVisitTourProps) {
  const params = useSearchParams();
  // The replay decision is latched synchronously on the first client
  // render: useSearchParams can resolve a tick after mount, and this
  // component's own strip effect (or a fast refresh) may already have
  // removed ?tour= by the time it does — reading window.location here
  // happens during render, before any effect can run.
  const [bootReplay] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('tour') === 'first',
  );
  const paramReplay = params.get('tour') === 'first';
  // bootReplay only has to survive until Walkthrough's mount
  // requestAnimationFrame has decided to open; after that the live
  // param drives replays again so the help link can reopen the tour.
  const [bootDone, setBootDone] = useState(false);
  useEffect(() => {
    if (!bootReplay || bootDone) return;
    const raf = requestAnimationFrame(() => setBootDone(true));
    return () => cancelAnimationFrame(raf);
  }, [bootReplay, bootDone]);
  const replay = paramReplay || (bootReplay && !bootDone);

  // Strip the replay param so a refresh does not reopen the tour.
  useEffect(() => {
    if (replay) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [replay]);

  return (
    <Walkthrough
      steps={steps}
      labels={labels}
      storageKey={STORAGE_KEY}
      defaultOpen={replay}
      replayEvent={FIRST_VISIT_TOUR_EVENT}
    />
  );
}
