// FirstVisitTour: the guided first-visit explainer over the landing
// page — four or five steps on the real sections, skippable, and it
// never opens on its own once finished. The help link reopens it via
// ?tour=first; finishing or skipping writes the done flag to
// localStorage so it stays silent afterwards.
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
      auto
      defaultOpen={replay}
    />
  );
}
