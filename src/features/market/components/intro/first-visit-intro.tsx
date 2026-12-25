// FirstVisitIntro: the full-screen welcome a brand-new visitor meets
// once — the brand lockup, the tagline, the animated excavator and one
// primary call to action. It replaces the first-visit tour as the
// auto-opening first experience (the tour itself stays available via
// ?tour=first). Dismissing writes the seen flag to localStorage so it
// never shows again; Escape closes without marking it seen.
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { BrandLockup } from '@/brand/brand-lockup';
import { Button } from '@/components/button';
import { APP_NAME } from '@/lib/app-name';
import { Excavator } from '../digger/excavator';
import {
  EXCAVATOR_PALETTES,
  type ExcavatorPaletteName,
} from '../digger/excavator-palettes';
import styles from './first-visit-intro.module.css';

const SEEN_KEY = 'mo3dty.intro.seen';

export interface FirstVisitIntroProps {
  /** Which wordmark the lockup draws — follows the page locale. */
  wordmark: 'ar' | 'latin';
  /** The brand tagline, already translated by the page. */
  subtitle: string;
  /** The primary call-to-action label, already translated. */
  cta: string;
}

export function FirstVisitIntro({ wordmark, subtitle, cta }: FirstVisitIntroProps) {
  const [open, setOpen] = useState(false);
  // Whether a ?tour= replay link is present, decided once and
  // synchronously during the first client render — before any effect
  // runs, so the tour's replaceState cannot strip the param first and
  // leave the intro stacking on top of it.
  const [tourReplay] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).has('tour'),
  );
  // Null until mounted: the palette must match the painted theme, and
  // reading data-theme during SSR would guess wrong on a dark system.
  const [paletteName, setPaletteName] = useState<ExcavatorPaletteName | null>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<Element | null>(null);

  // Open once, after mount, only when the visitor has never seen it.
  // A ?tour= replay link wins: the tour opens instead of stacking
  // under the intro.
  useEffect(() => {
    if (tourReplay) return;
    const raf = requestAnimationFrame(() => {
      try {
        if (!window.localStorage.getItem(SEEN_KEY)) setOpen(true);
      } catch {
        setOpen(true);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [tourReplay]);

  // Follow the theme live: the site toggle repaints <html data-theme>
  // without a reload, and the digger takes the matching palette with it.
  useEffect(() => {
    const read = () =>
      setPaletteName(
        document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
      );
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  // Focus lands on the call to action and returns to whatever had it.
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement;
    introRef.current?.focus();
    return () => {
      const el = restoreFocusRef.current;
      if (el instanceof HTMLElement) el.focus();
      restoreFocusRef.current = null;
    };
  }, [open]);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Storage unavailable — the intro simply closes.
    }
    setOpen(false);
  }, []);

  // Escape closes without marking seen — one accidental keypress must
  // not silence the intro forever.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;
  const palette = paletteName ? EXCAVATOR_PALETTES[paletteName] : null;
  // The scene background comes from the same palette as the digger, so
  // the whole intro repaints with the theme.
  const introVars = palette
    ? ({ '--exc-bg': palette.bg } as CSSProperties)
    : undefined;

  return (
    <div
      ref={introRef}
      className={styles.intro}
      style={introVars}
      role="dialog"
      aria-modal="true"
      aria-label={APP_NAME}
      tabIndex={-1}
    >
      <div className={styles.stage}>
        <BrandLockup
          wordmark={wordmark}
          variant="stacked"
          wordmarkHeight={44}
          label={APP_NAME}
        />
        <p className={styles.subtitle}>{subtitle}</p>
        <div className={styles.digger}>
          {palette ? <Excavator palette={palette} /> : null}
        </div>
        <Button variant="primary" onClick={dismiss}>
          {cta}
        </Button>
      </div>
    </div>
  );
}
