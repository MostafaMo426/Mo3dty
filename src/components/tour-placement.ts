// Tour placement maths: pure functions that decide where the spotlight
// scrolls and how much bottom scroll room the card needs. Kept free of
// DOM and React so the geometry can be unit-tested at any viewport —
// including the phone-landscape heights where the free area used to
// invert and the card landed on top of its own target.

export interface TourFreeArea {
  /** Top edge of the usable band, in viewport px. */
  top: number;
  /** Bottom edge of the usable band — just above the tour card. */
  bottom: number;
}

/** breathing room kept between content and the header/card edges */
const EDGE = 16;
/** minimum usable band even if the card is taller than the viewport */
const MIN_BAND = EDGE;

/**
 * The band a spotlit target may occupy: below whatever part of the
 * header is still on screen, above the tour card. The header is not
 * sticky — once scrolled past it its bottom edge is negative and only
 * the edge margin remains. The result can never invert: bottom is at
 * least MIN_BAND below top.
 */
export function tourFreeArea(
  headerBottomViewport: number,
  cardTop: number,
  viewportHeight: number,
): TourFreeArea {
  const top = Math.max(EDGE, headerBottomViewport + EDGE);
  const bottom = Math.max(
    top + MIN_BAND,
    Math.min(cardTop, viewportHeight) - EDGE,
  );
  return { top, bottom };
}

export interface TourScrollPlanInput {
  /** Header's bottom edge in document px (0-ish when no header). */
  headerBottomDoc: number;
  /** Tour card's top edge in viewport px — the card is position:fixed. */
  cardTop: number;
  viewportHeight: number;
  /** Target position in document px. */
  targetTop: number;
  targetHeight: number;
  scrollY: number;
  /** Natural bottom of the page content in document px. */
  contentBottom: number;
}

export interface TourScrollPlan extends TourFreeArea {
  /** Where window.scrollTo should land, clamped at 0. */
  scrollTop: number;
  /** Extra bottom padding the document needs so scrollTop is reachable. */
  room: number;
}

/**
 * Plan the scroll for one step. Because the header scrolls away with
 * the page, the free top depends on the scroll position itself, so the
 * plan iterates to a fixed point (three passes always converge: the
 * header is either fully visible or fully gone).
 *
 * A target that fits the free band is centred in it; a taller target is
 * pinned by its top edge so its start stays visible. `room` is the
 * exact shortfall between the scroll the target needs and the scroll
 * range the page already has — zero when the page can already reach
 * it, so short pages get no blank band.
 */
export function planTourScroll(input: TourScrollPlanInput): TourScrollPlan {
  const targetTopDoc = input.targetTop + input.scrollY;
  let scrollTop = 0;
  let area = tourFreeArea(
    input.headerBottomDoc - scrollTop,
    input.cardTop,
    input.viewportHeight,
  );
  for (let pass = 0; pass < 3; pass++) {
    const bandHeight = area.bottom - area.top;
    const next =
      input.targetHeight <= bandHeight
        ? targetTopDoc +
          input.targetHeight / 2 -
          (area.top + area.bottom) / 2
        : targetTopDoc - area.top;
    scrollTop = Math.max(0, next);
    area = tourFreeArea(
      input.headerBottomDoc - scrollTop,
      input.cardTop,
      input.viewportHeight,
    );
  }
  const room =
    scrollTop > 0
      ? Math.max(
          0,
          Math.ceil(scrollTop + input.viewportHeight - input.contentBottom),
        )
      : 0;
  return { ...area, scrollTop, room };
}
