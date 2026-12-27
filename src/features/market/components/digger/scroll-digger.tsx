// ScrollDigger: the landing page's scroll-driven excavator — the same
// drawing and the same two palettes as the first-visit intro, so the
// visitor meets one machine twice. Two placements share the element:
// at 76em (1216px) and up it is the fixed page-length ornament in the
// margin beside the content, crawling from the top of the page to a
// rest on the footer; below that it is in-content art inside the hero,
// placed by CSS alone. The margin mode is driven by scroll position
// only: one rAF per scroll/resize burst writes a translateY transform
// and --dig-* custom properties — transform and opacity only, never
// layout, never a permanent loop. The driver is gated behind
// matchMedia('(min-width: 1216px)') so it never writes placement styles
// in the hero mode, and a measured gutter check against .page-shell
// scales the margin digger down to fit beside the text column rather
// than letting it overlap the copy. prefers-reduced-motion freezes the
// dig while the travel continues.
'use client';

import { useEffect, useRef, useState } from 'react';
import { Excavator } from './excavator';
import {
  EXCAVATOR_PALETTES,
  type ExcavatorPaletteName,
} from './excavator-palettes';
import { diggerPose, heroDiggerPose } from './scroll-digger-pose';
import styles from './scroll-digger.module.css';

/** Fallback width only — the real rendered width is measured at runtime. */
const DIGGER_WIDTH_FALLBACK = 144;
/** Total breathing room kept between the digger and the text column. */
const GUTTER_INSET = 4;

// Both placement modes drive the same arm: write the five pose vars
// the Excavator's scroll mode reads.
function writeDigVars(
  host: HTMLElement,
  pose: { boom: number; stick: number; bucket: number; dust: number; track: number },
) {
  host.style.setProperty('--dig-boom', String(pose.boom));
  host.style.setProperty('--dig-stick', String(pose.stick));
  host.style.setProperty('--dig-bucket', String(pose.bucket));
  host.style.setProperty('--dig-dust', String(pose.dust));
  host.style.setProperty('--dig-track', String(pose.track));
}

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
    // Margin mode exists only at 1216px and up; below that the digger
    // is hero art positioned entirely by CSS.
    const wideQuery = window.matchMedia('(min-width: 1216px)');
    let raf = 0;

    const update = () => {
      raf = 0;
      if (!wideQuery.matches) {
        // Hero mode: the digger is in-content art anchored to the hero's
        // inline-start bottom by CSS. The driver only adds a small
        // scroll-driven travel (hero top to hero bottom) and the same
        // --dig-* pose the margin ornament uses — never placement,
        // scale or a horizontal move. insetInlineStart is cleared so a
        // resize down from margin mode cannot strand margin styles.
        host.style.insetInlineStart = '';
        const hero = host.parentElement;
        if (!hero) {
          host.style.transform = '';
          return;
        }
        const heroRect = hero.getBoundingClientRect();
        const heroDocTop = heroRect.top + window.scrollY;
        const heroPose = heroDiggerPose({
          scrollY: window.scrollY,
          heroDocTop,
          heroDocBottom: heroDocTop + heroRect.height,
          reducedMotion: reducedQuery.matches,
        });
        // The stylesheet's translateY(50%) hang is preserved inside the
        // calc so the machine keeps its place and only gains travel.
        host.style.transform = `translateY(calc(50% + ${heroPose.travel}px))`;
        writeDigVars(host, heroPose);
        return;
      }
      const doc = document.documentElement;
      const footer = document.querySelector<HTMLElement>('.site-footer');
      const shell = document.querySelector<HTMLElement>('.page-shell');
      if (!shell) {
        host.style.visibility = 'hidden';
        return;
      }

      // Fit check: the gutter is the space between the viewport edge
      // and the page-shell text column (its padding is empty margin).
      // The digger's real rendered width is measured — the root font
      // size grows at the wide breakpoints, so a rem-based CSS width is
      // not a constant. When the gutter cannot hold it, the digger
      // scales down (transform only, aspect kept by the SVG) to fit
      // the margin beside the copy.
      const rect = shell.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(shell).paddingLeft) || 0;
      const gutter = Math.min(
        rect.left + pad,
        window.innerWidth - (rect.right - pad),
      );
      const naturalW = host.offsetWidth || DIGGER_WIDTH_FALLBACK;
      const scale = Math.min(
        1,
        Math.max(0.02, (gutter - GUTTER_INSET) / naturalW),
      );
      host.style.visibility = 'visible';
      // Centre the digger inside the gutter on the inline-start side;
      // inset-inline-start maps to the correct side in RTL automatically.
      // The value may be negative: when the gutter is narrower than the
      // digger's layout box, the layout box hangs off the viewport edge
      // and the scale transform keeps the *visual* centre on the gutter
      // centre — that is what keeps the shrunken digger off the copy.
      host.style.insetInlineStart = `${(gutter - naturalW) / 2}px`;

      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const pose = diggerPose({
        scrollY: window.scrollY,
        maxScroll,
        viewportHeight: window.innerHeight,
        footerDocTop: footer
          ? footer.getBoundingClientRect().top + window.scrollY
          : doc.scrollHeight,
        diggerHeight: (host.offsetHeight || 96) * scale,
        reducedMotion: reducedQuery.matches,
      });
      host.style.transform = `translateY(${pose.y}px) scale(${scale})`;
      writeDigVars(host, pose);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    reducedQuery.addEventListener('change', schedule);
    wideQuery.addEventListener('change', schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      reducedQuery.removeEventListener('change', schedule);
      wideQuery.removeEventListener('change', schedule);
    };
  }, []);

  const palette = paletteName ? EXCAVATOR_PALETTES[paletteName] : null;

  return (
    <div ref={hostRef} className={styles.digger} aria-hidden="true">
      {palette ? <Excavator palette={palette} mode="scroll" /> : null}
    </div>
  );
}
