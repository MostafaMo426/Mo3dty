// Walkthrough: the shared guided-tour card used by the first-visit
// explainer and the per-role walkthroughs. It walks steps over the real
// page — the active step's [data-tour] target is scrolled into view and
// ringed. Once finished or skipped the storageKey is set and the tour
// never opens on its own again; a replay event or defaultOpen reopens
// it any time. All motion respects prefers-reduced-motion (smooth
// scrolling becomes instant).
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from './button';
import styles from './walkthrough.module.css';

export interface TourStep {
  title: string;
  body: string;
  /** Value of a [data-tour] attribute to spotlight, when the step has one. */
  target?: string;
}

export interface WalkthroughLabels {
  skip: string;
  back: string;
  next: string;
  done: string;
}

export interface WalkthroughProps {
  steps: TourStep[];
  labels: WalkthroughLabels;
  /** localStorage key; once set the tour never auto-opens again. */
  storageKey: string;
  /** When true, check storage on mount and auto-open if never finished. */
  auto?: boolean;
  /** Open immediately on mount regardless of storage (replay requests). */
  defaultOpen?: boolean;
  /** window event name that reopens the tour at step one. */
  replayEvent?: string;
}

export function Walkthrough({
  steps,
  labels,
  storageKey,
  auto = false,
  defaultOpen = false,
  replayEvent,
}: WalkthroughProps) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const spotlightRef = useRef<HTMLElement | null>(null);

  const finish = useCallback(() => {
    try {
      window.localStorage.setItem(storageKey, '1');
    } catch {
      // Storage unavailable (private mode) — the tour simply closes.
    }
    setOpen(false);
  }, [storageKey]);

  // Open decisions run after mount inside requestAnimationFrame so the
  // first paint is never blocked and the lint rule against synchronous
  // setState in effects stays happy.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (defaultOpen) {
        setIndex(0);
        setOpen(true);
        return;
      }
      if (!auto) return;
      try {
        if (!window.localStorage.getItem(storageKey)) setOpen(true);
      } catch {
        setOpen(true);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [auto, defaultOpen, storageKey]);

  useEffect(() => {
    if (!replayEvent) return;
    const onReplay = () => {
      setIndex(0);
      setOpen(true);
    };
    window.addEventListener(replayEvent, onReplay);
    return () => window.removeEventListener(replayEvent, onReplay);
  }, [replayEvent]);

  const target = open ? steps[index]?.target : undefined;
  useEffect(() => {
    const el = target
      ? document.querySelector<HTMLElement>(`[data-tour="${target}"]`)
      : null;
    spotlightRef.current?.classList.remove('tour-spotlight');
    spotlightRef.current = el;
    if (!el) return;
    el.classList.add('tour-spotlight');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    return () => {
      el.classList.remove('tour-spotlight');
      if (spotlightRef.current === el) spotlightRef.current = null;
    };
  }, [target, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, finish]);

  if (!open || steps.length === 0) return null;
  const step = steps[Math.min(index, steps.length - 1)];
  const last = index >= steps.length - 1;

  return (
    <div className={styles.tour} role="dialog" aria-label={step.title}>
      <div className={styles.tourHead}>
        <span className={styles.tourCount}>
          {index + 1} / {steps.length}
        </span>
        <button type="button" className={styles.tourSkip} onClick={finish}>
          {labels.skip}
        </button>
      </div>
      <h2 className={styles.tourTitle}>{step.title}</h2>
      <p className={styles.tourBody}>{step.body}</p>
      <div className={styles.tourNav}>
        {index > 0 ? (
          <Button variant="ghost" onClick={() => setIndex((i) => i - 1)}>
            {labels.back}
          </Button>
        ) : null}
        <span className={styles.tourSpacer} />
        <Button
          variant={last ? 'primary' : 'secondary'}
          onClick={() => (last ? finish() : setIndex((i) => i + 1))}
        >
          {last ? labels.done : labels.next}
        </Button>
      </div>
    </div>
  );
}
