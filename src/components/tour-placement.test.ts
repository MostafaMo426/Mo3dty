// Tour placement maths: the free band between header and card must
// never invert — even on a 320px-tall phone-landscape viewport — and
// the planned scroll must leave the whole target above the card.
import { describe, expect, it } from 'vitest';
import { planTourScroll, tourFreeArea } from './tour-placement';

describe('tourFreeArea', () => {
  it('never inverts, even when the card is taller than the viewport', () => {
    for (const viewport of [240, 280, 320, 375, 390, 568, 844]) {
      for (const cardTop of [40, 80, 120, 200, 400]) {
        const area = tourFreeArea(72, cardTop, viewport);
        expect(area.bottom).toBeGreaterThan(area.top);
      }
    }
  });

  it('drops the header reservation once the header has scrolled away', () => {
    // Header bottom 72px above the viewport top → only the edge remains.
    const area = tourFreeArea(-56, 200, 320);
    expect(area.top).toBe(16);
  });
});

describe('planTourScroll', () => {
  // iPhone SE landscape: 568x320, admin step 1 (Online now card,
  // ~101px tall) on a page ~1300px of content.
  const landscape = {
    headerBottomDoc: 72,
    cardTop: 164, // the compact card under (height < 28em)
    viewportHeight: 320,
    targetTop: 0,
    targetHeight: 101,
    scrollY: 0,
    contentBottom: 1300,
  };

  it('keeps the whole target above the card at 568x320', () => {
    const targetTopDoc = 300; // stat card sits mid-page
    const plan = planTourScroll({ ...landscape, targetTop: targetTopDoc });
    const targetBottomViewport = targetTopDoc + landscape.targetHeight - plan.scrollTop;
    expect(targetBottomViewport).toBeLessThanOrEqual(plan.bottom);
    expect(plan.scrollTop).toBeGreaterThan(0);
  });

  it('keeps the whole target above the card at 667x375', () => {
    const plan = planTourScroll({
      ...landscape,
      viewportHeight: 375,
      cardTop: 206,
      targetTop: 300,
    });
    const targetBottomViewport = 300 + landscape.targetHeight - plan.scrollTop;
    expect(targetBottomViewport).toBeLessThanOrEqual(plan.bottom);
  });

  it('adds no scroll room when the page already reaches the target', () => {
    const plan = planTourScroll({
      ...landscape,
      viewportHeight: 800,
      cardTop: 560,
      targetTop: 200,
      contentBottom: 5000,
    });
    expect(plan.room).toBe(0);
  });

  it('adds exactly the shortfall on a page too short to reach', () => {
    const plan = planTourScroll({
      ...landscape,
      viewportHeight: 800,
      cardTop: 560,
      targetTop: 900,
      targetHeight: 101,
      contentBottom: 1000,
    });
    // Needs scrollTop s.t. target centres in the band; maxScroll is
    // 1000-800=200, so room must cover the difference.
    expect(plan.room).toBeGreaterThan(0);
    expect(plan.room).toBe(
      Math.ceil(plan.scrollTop + 800 - 1000),
    );
  });
});
