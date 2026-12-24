// ScrollDigger: the landing page's scroll-driven excavator — the same
// drawing and the same two palettes as the first-visit intro, so the
// visitor meets one machine twice. It lives in the page margin beside
// the content and crawls from the top of the page to a rest on the
// footer, driven by scroll position only: one rAF per scroll/resize
// burst writes a translateY transform and --dig-* custom properties —
// transform and opacity only, never layout, never a permanent loop.
// It steps aside under 768px (CSS) and whenever the gutter beside the
// text column is too narrow to hold it (measured, not assumed), and
// prefers-reduced-motion freezes the dig while the travel continues.
'use client';

import { useEffect, useRef, useState } from 'react';
import { Excavator } from './excavator';
import {
  EXCAVATOR_PALETTES,
  type ExcavatorPaletteName,
} from './excavator-palettes';
import { diggerPose } from './scroll-digger-pose';
import styles from './scroll-digger.module.css';

/** Rendered width of the digger; the pose maths and the fit check share it. */
const DIGGER_WIDTH = 144;
/** Breathing room kept between the digger and the text column. */
const GUTTER_GAP = 16;

export function ScrollDigger() {
  const hostRef = useRef<HTMLDivElement>(null);
  // Null until mounted: the palette must match the painted theme, and
  // reading data-theme during SSR would guess wrong on a dark system.
  const [paletteName, setPaletteName] = useState<ExcavatorPaletteName | null>(null);

  // Follow the theme live, exactly like the intro: the site toggle
  // repaints <html data-theme> and the digger takes the matching
  // palette with no reload and no flash.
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

  // Scroll/resize drive: measure the gutter beside the text column,
  // hide when it cannot hold the digger, and write the pose. One rAF
  // per burst — no interval, no animation loop.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;

    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const footer = document.querySelector<HTMLElement>('.site-footer');
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const pose = diggerPose({
        scrollY: window.scrollY,
        maxScroll,
        viewportHeight: window.innerHeight,
        footerDocTop: footer
          ? footer.getBoundingClientRect().top + window.scrollY
          : doc.scrollHeight,
        diggerHeight: host.offsetHeight || 96,
        reducedMotion: reducedQuery.matches,
      });
      host.style.transform = `translateY(${pose.y}px)`;
      host.style.setProperty('--dig-boom', String(pose.boom));
      host.style.setProperty('--dig-stick', String(pose.stick));
      host.style.setProperty('--dig-bucket', String(pose.bucket));
      host.style.setProperty('--dig-dust', String(pose.dust));
      host.style.setProperty('--dig-track', String(pose.track));

      // Fit check: the gutter is the space between the viewport edge
      // and the page-shell text column (its padding is empty margin).
      const shell = document.querySelector<HTMLElement>('.page-shell');
      if (!shell) {
        host.style.visibility = 'hidden';
        host.style.insetInlineStart = '0px';
        return;
      }
      const rect = shell.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(shell).paddingLeft) || 0;
      const gutter = Math.min(
        rect.left + pad,
        window.innerWidth - (rect.right - pad),
      );
      const fits = gutter >= DIGGER_WIDTH + GUTTER_GAP;
      host.style.visibility = fits ? 'visible' : 'hidden';
      // Centre the digger inside the gutter on the inline-start side;
      // inset-inline-start maps to the correct side in RTL automatically.
      host.style.insetInlineStart = `${Math.max(0, (gutter - DIGGER_WIDTH) / 2)}px`;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reducedQuery.addEventListener('change', schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reducedQuery.removeEventListener('change', schedule);
    };
  }, []);

  const palette = paletteName ? EXCAVATOR_PALETTES[paletteName] : null;

  return (
    <div ref={hostRef} className={styles.digger} aria-hidden="true">
      {palette ? <Excavator palette={palette} mode="scroll" /> : null}
    </div>
  );
}
