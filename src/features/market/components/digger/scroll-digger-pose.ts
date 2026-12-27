// Scroll-digger pose: the pure maths behind the landing digger — where
// it sits vertically for a given scroll position and what pose the arm,
// bucket, tracks and dust hold. Framework-free so it is unit-testable
// with no DOM. The driver writes the result as a translateY transform
// plus --dig-* custom properties; nothing here touches layout.

export interface DiggerPoseInput {
  /** Current window.scrollY. */
  scrollY: number;
  /** scrollHeight - innerHeight; 0 on a page that cannot scroll. */
  maxScroll: number;
  /** window.innerHeight — where the digger starts and rests. */
  viewportHeight: number;
  /** Footer top edge in document coordinates. */
  footerDocTop: number;
  /** Rendered height of the digger in px. */
  diggerHeight: number;
  /** prefers-reduced-motion: freeze the dig, keep the travel. */
  reducedMotion: boolean;
}

export interface DiggerPose {
  /** Viewport y of the digger's top edge, in px. */
  y: number;
  /** Boom rotation, degrees (0 rest, -26 mid-dig). */
  boom: number;
  /** Stick counter-rotation, degrees. */
  stick: number;
  /** Bucket tip, degrees — only at the end of a dig. */
  bucket: number;
  /** Dirt/dust amount 0-1 at the bucket lip. */
  dust: number;
  /** Track crawl offset, px. */
  track: number;
}

const START_VIEWPORT_FRACTION = 0.34;
const DIG_CYCLE_PX = 240;
/** Extra downward travel the hero digger makes as the hero scrolls out. */
const HERO_TRAVEL_PX = 56;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// One dig per DIG_CYCLE_PX scrolled: the arm sweeps down and back, the
// bucket tips at the bottom of the sweep, dust follows the dig. Shared
// by the margin ornament and the hero art so both machines move alike.
function digCyclePose(scrollY: number) {
  const phase = (scrollY / DIG_CYCLE_PX) % 1;
  const dig = Math.sin(phase * Math.PI);
  const bucketDig = clamp01((dig - 0.55) / 0.45);
  return {
    boom: -26 * dig,
    stick: 13 * dig,
    bucket: 35 * bucketDig,
    dust: 0.9 * dig * dig,
    track: 2 * Math.sin(phase * Math.PI * 2),
  };
}

export function diggerPose(input: DiggerPoseInput): DiggerPose {
  const progress = input.maxScroll > 0
    ? clamp01(input.scrollY / input.maxScroll)
    : 0;

  // Start near the top third of the viewport; end with the digger's
  // bottom edge resting on the footer's top edge at full scroll.
  const startTop = input.viewportHeight * START_VIEWPORT_FRACTION;
  const footerTopAtEnd = input.footerDocTop - input.maxScroll;
  const endTop = footerTopAtEnd - input.diggerHeight;
  const travel = Math.max(0, endTop - startTop);
  const y = startTop + travel * progress;

  if (input.reducedMotion) {
    return { y, boom: 0, stick: 0, bucket: 0, dust: 0, track: 0 };
  }

  return { y, ...digCyclePose(input.scrollY) };
}

export interface HeroDiggerPoseInput {
  /** Current window.scrollY. */
  scrollY: number;
  /** Hero's top edge in document coordinates. */
  heroDocTop: number;
  /** Hero's bottom edge in document coordinates. */
  heroDocBottom: number;
  /** prefers-reduced-motion: no travel and no dig at all. */
  reducedMotion: boolean;
}

export interface HeroDiggerPose {
  /** Extra px added to the CSS 50% hang, 0 to HERO_TRAVEL_PX. */
  travel: number;
  boom: number;
  stick: number;
  bucket: number;
  dust: number;
  track: number;
}

// The hero digger's range is the hero itself: progress runs from the
// hero's top edge to its bottom edge in document coordinates — the
// scroll distance over which the hero leaves the viewport — and the
// machine travels HERO_TRAVEL_PX downward over it, digging into the
// section below. Reduced motion stills it completely.
export function heroDiggerPose(input: HeroDiggerPoseInput): HeroDiggerPose {
  if (input.reducedMotion) {
    return { travel: 0, boom: 0, stick: 0, bucket: 0, dust: 0, track: 0 };
  }
  const span = Math.max(1, input.heroDocBottom - input.heroDocTop);
  const progress = clamp01((input.scrollY - input.heroDocTop) / span);
  return {
    travel: HERO_TRAVEL_PX * progress,
    ...digCyclePose(input.scrollY),
  };
}
