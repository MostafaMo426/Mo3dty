// FirstVisitTour: the guided first-visit explainer over the landing
// page — skippable, and it never opens on its own once finished. It no
// longer auto-runs: the full-screen FirstVisitIntro is what a new
// visitor meets first, and this tour stays reachable through the help
// link's ?tour=first replay, which writes nothing until Skip or Done.
'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Walkthrough, type TourStep, type WalkthroughLabels } from './walkthrough';

const STORAGE_KEY = 'mo3dty.tour.first-visit';

export interface FirstVisitTourProps {
  steps: TourStep[];
  labels: WalkthroughLabels;
}

export function FirstVisitTour({ steps, labels }: FirstVisitTourProps) {
  const params = useSearchParams();
  const replay = params.get('tour') === 'first';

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
    />
  );
}
