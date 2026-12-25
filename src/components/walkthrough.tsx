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
import { planTourScroll, tourFreeArea } from './tour-placement';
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

  const firstTarget = steps[0]?.target ?? null;

  // The step a replay should land on: the first targeted step whose
  // [data-tour] element exists on the current page, so Help on a
  // listing detail skips the browse-grid step and lands on the booking
  // step. Steps without a target are never landing candidates — they
  // stay reachable through Next. When no targeted step exists the tour
  // still opens at step one, so a replay works either way.
  const firstPresentStep = useCallback(() => {
    const index = steps.findIndex(
      (step) =>
        step.target !== undefined &&
        document.querySelector(`[data-tour="${step.target}"]`) !== null,
    );
    return index === -1 ? 0 : index;
  }, [steps]);

  // Open decisions run after mount inside requestAnimationFrame so the
  // first paint is never blocked and the lint rule against synchronous
  // setState in effects stays happy.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (defaultOpen) {
        setIndex(firstPresentStep());
        setOpen(true);
        return;
      }
      if (!auto) return;
      // Auto-open only where the first step's target exists — on an
      // empty marketplace the grid is not rendered and the card would
      // float over a blank page with nothing highlighted. Replay links
      // (defaultOpen) still open it either way.
      if (
        firstTarget &&
        !document.querySelector(`[data-tour="${firstTarget}"]`)
      ) {
        return;
      }
      try {
        if (!window.localStorage.getItem(storageKey)) setOpen(true);
      } catch {
        setOpen(true);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [auto, defaultOpen, storageKey, firstTarget, firstPresentStep]);

  useEffect(() => {
    if (!replayEvent) return;
    const onReplay = () => {
      setIndex(firstPresentStep());
      setOpen(true);
    };
    window.addEventListener(replayEvent, onReplay);
    return () => window.removeEventListener(replayEvent, onReplay);
  }, [replayEvent, firstPresentStep]);

  const target = open ? steps[index]?.target : undefined;
  useEffect(() => {
    const docEl = document.documentElement;
    const el = target
      ? document.querySelector<HTMLElement>(`[data-tour="${target}"]`)
      : null;
    spotlightRef.current?.classList.remove('tour-spotlight');
    spotlightRef.current = el;
    if (!el) {
      // No target on this step — no scroll room needed either.
      docEl.style.setProperty('--tour-scroll-room', '0px');
      return;
    }
    el.classList.add('tour-spotlight');
    // The tour-open class may not be applied yet on the first step (its
    // effect runs after this one) — add it now so the scroll-room
    // padding below is live for the measurement and the scrollTo.
    docEl.classList.add('tour-open');

    // Reserve bottom scroll room only when the document is too short to
    // scroll this target clear of the card — exactly the shortfall, so
    // a page that already has room (or a target already visible) gets
    // no blank band under the footer. The header is not sticky: only
    // the part still on screen reserves space.
    const headerBottom =
      document.querySelector('.site-header')?.getBoundingClientRect().bottom ??
      0;
    const cardTop =
      cardRef.current?.getBoundingClientRect().top ?? window.innerHeight;
    const rect = el.getBoundingClientRect();
    // Measure with any previous step's room removed first, so padding
    // never feeds back into its own measurement. The body's own bottom
    // edge is the honest content bottom — scrollHeight is clamped to
    // the viewport — and it is what the padding extends.
    docEl.style.setProperty('--tour-scroll-room', '0px');
    const contentBottom =
      document.body.getBoundingClientRect().bottom + window.scrollY;
    const area = tourFreeArea(headerBottom, cardTop, window.innerHeight);
    if (rect.top >= area.top && rect.bottom <= area.bottom) {
      // The target already sits clear of the header and the card.
      return () => {
        el.classList.remove('tour-spotlight');
        if (spotlightRef.current === el) spotlightRef.current = null;
      };
    }
    const plan = planTourScroll({
      headerBottomDoc: headerBottom + window.scrollY,
      cardTop,
      viewportHeight: window.innerHeight,
      targetTop: rect.top,
      targetHeight: rect.height,
      scrollY: window.scrollY,
      contentBottom,
    });
    docEl.style.setProperty('--tour-scroll-room', `${plan.room}px`);
    // Flush layout so scrollTo sees the new scroll range — without this
    // the scroll clamps to the old maximum and stops short of the room
    // the padding just added.
    void docEl.scrollHeight;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: plan.scrollTop,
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
      <div className={styles.tourLive} aria-live="polite">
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
