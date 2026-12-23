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
  const cardRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<Element | null>(null);

  // Skip and Done write the permanent done flag; Escape only closes, so
  // one accidental keypress cannot silence the tour forever.
  const finish = useCallback(() => {
    try {
      window.localStorage.setItem(storageKey, '1');
    } catch {
      // Storage unavailable (private mode) — the tour simply closes.
    }
    setOpen(false);
  }, [storageKey]);

  const dismiss = useCallback(() => setOpen(false), []);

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

    // Centre the target in the free area between the header and the tour
    // card — scrollIntoView cannot know the card is covering the bottom,
    // and the last sections need the extra scroll room tour-open adds.
    const headerH =
      document.querySelector('.site-header')?.getBoundingClientRect().height ??
      64;
    const cardH = cardRef.current?.getBoundingClientRect().height ?? 0;
    const freeTop = headerH + 16;
    const freeBottom = window.innerHeight - cardH - 16;
    const rect = el.getBoundingClientRect();
    const elCenter = rect.top + window.scrollY + rect.height / 2;
    const desiredCenter = (freeTop + freeBottom) / 2;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(0, elCenter - desiredCenter),
      behavior: reduce ? 'auto' : 'smooth',
    });
    return () => {
      el.classList.remove('tour-spotlight');
      if (spotlightRef.current === el) spotlightRef.current = null;
    };
  }, [target, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, dismiss]);

  // Extra scroll room while open so even the last section can rise above
  // the card; focus lands inside the card and returns on close.
  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add('tour-open');
    restoreFocusRef.current = document.activeElement;
    cardRef.current?.focus();
    return () => {
      document.documentElement.classList.remove('tour-open');
      const el = restoreFocusRef.current;
      if (el instanceof HTMLElement) el.focus();
      restoreFocusRef.current = null;
    };
  }, [open]);

  if (!open || steps.length === 0) return null;
  const step = steps[Math.min(index, steps.length - 1)];
  const last = index >= steps.length - 1;

  return (
    <div
      ref={cardRef}
      className={styles.tour}
      role="dialog"
      aria-modal="false"
      aria-label={step.title}
      tabIndex={-1}
    >
      <div className={styles.tourHead}>
        <span className={styles.tourCount} dir="ltr">
          {index + 1} / {steps.length}
        </span>
        <button type="button" className={styles.tourSkip} onClick={finish}>
          {labels.skip}
        </button>
      </div>
      {/* aria-live announces each step as it changes. */}
      <div aria-live="polite">
        <h2 className={styles.tourTitle}>{step.title}</h2>
        <p className={styles.tourBody}>{step.body}</p>
      </div>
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
