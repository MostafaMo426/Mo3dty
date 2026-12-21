// BrandScroll: the scroll identity — a band of marks that drift at
// different rates while the hero mark draws itself on as the band travels
// through the viewport. Progress is scroll-linked (not timed), and the
// whole piece is static under prefers-reduced-motion.
'use client';

import { useEffect, useRef } from 'react';
import { MARK_OUTLINE, BrandMark } from './brand-mark';
import styles from './brand-scroll.module.css';

const DRIFT_FACTORS = [1, -1.4, 0.7, -0.9, 1.2, -0.6];

export function BrandScroll({ label }: { label: string }) {
  const bandRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = band.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 while the band enters, 1 once its centre passes mid-viewport.
      const progress = Math.min(Math.max((vh * 0.75 - rect.top) / (vh * 0.75), 0), 1);
      band.style.setProperty('--scroll-progress', progress.toFixed(4));
      const rows = band.querySelectorAll<HTMLElement>('[data-drift]');
      rows.forEach((row, index) => {
        const factor = DRIFT_FACTORS[index % DRIFT_FACTORS.length];
        row.style.transform = `translateX(${((progress - 0.5) * factor * 120).toFixed(1)}px)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={bandRef} className={styles.band} role="img" aria-label={label}>
      <svg className={styles.hero} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={MARK_OUTLINE}
          fill="none"
          stroke="var(--color-text)"
          strokeWidth="1.6"
          strokeLinejoin="round"
          pathLength={100}
        />
      </svg>
      {DRIFT_FACTORS.map((_, index) => (
        <div key={index} className={styles.row} data-drift="">
          {Array.from({ length: 8 }, (_, i) => (
            <BrandMark key={i} size={index % 2 === 0 ? 28 : 18} />
          ))}
        </div>
      ))}
    </div>
  );
}
