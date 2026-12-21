// BrandLockup: the mark on its yellow tile next to the wordmark. The
// wordmark is SVG path data (wordmark-paths.ts) — it renders the same
// with no webfont loaded, in both themes and both directions.
import styles from './brand-lockup.module.css';
import { BrandMark } from './brand-mark';
import { WORDMARK_AR, WORDMARK_LATIN } from './wordmark-paths';

export type WordmarkVariant = 'ar' | 'latin';
export type LockupVariant = 'inline' | 'stacked';

const WORDMARKS = { ar: WORDMARK_AR, latin: WORDMARK_LATIN } as const;

export interface BrandLockupProps {
  wordmark?: WordmarkVariant;
  variant?: LockupVariant;
  /** Pixel height of the wordmark; the mark tile scales with it. */
  wordmarkHeight?: number;
  /** Accessible name for the whole lockup (e.g. the app name constant). */
  label: string;
  className?: string;
}

/** The wordmark alone — path-drawn, no webfont needed. */
export function BrandWordmark({
  variant = 'ar',
  height = 28,
}: {
  variant?: WordmarkVariant;
  height?: number;
}) {
  const { viewBox, d } = WORDMARKS[variant];
  const [, , vbW, vbH] = viewBox.split(' ').map(Number);
  return (
    <svg
      viewBox={viewBox}
      width={(vbW / vbH) * height}
      height={height}
      className={styles.wordmark}
      aria-hidden="true"
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}

export function BrandLockup({
  wordmark = 'ar',
  variant = 'inline',
  wordmarkHeight = 28,
  label,
  className,
}: BrandLockupProps) {
  const markSize = Math.round(wordmarkHeight * 0.86);
  return (
    <span
      className={[styles.lockup, styles[variant], className].filter(Boolean).join(' ')}
      role="img"
      aria-label={label}
    >
      <span className={styles.tile} style={{ width: markSize, height: markSize }}>
        <BrandMark size={Math.round(markSize * 0.72)} />
      </span>
      <BrandWordmark variant={wordmark} height={wordmarkHeight} />
    </span>
  );
}
