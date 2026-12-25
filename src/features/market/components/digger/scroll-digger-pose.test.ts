// Scroll-digger pose maths: the digger starts near the top third of the
// viewport, travels with scroll progress, and comes to rest on the
// footer at full scroll; the dig cycle repeats every 240px and freezes
// entirely under reduced motion while the travel continues.
import { describe, expect, it } from 'vitest';
import { diggerPose } from './scroll-digger-pose';

const BASE = {
  maxScroll: 3000,
  viewportHeight: 800,
  footerDocTop: 3800,
  diggerHeight: 96,
  reducedMotion: false,
};

describe('diggerPose', () => {
  it('starts at the top-third position when scroll is 0', () => {
    const pose = diggerPose({ ...BASE, scrollY: 0 });
    expect(pose.y).toBeCloseTo(800 * 0.34);
  });

  it('rests on the footer at full scroll', () => {
    const pose = diggerPose({ ...BASE, scrollY: BASE.maxScroll });
    // Footer top at full scroll is footerDocTop - maxScroll in viewport
    // coords; the digger bottom must equal it.
    const footerTopAtEnd = BASE.footerDocTop - BASE.maxScroll;
    expect(pose.y + BASE.diggerHeight).toBeCloseTo(footerTopAtEnd);
  });

  it('moves monotonically down as the reader scrolls', () => {
    const ys = [0, 500, 1500, 2999, 3000].map(
      (scrollY) => diggerPose({ ...BASE, scrollY }).y,
    );
    for (let i = 1; i < ys.length; i++) {
      expect(ys[i]).toBeGreaterThanOrEqual(ys[i - 1]);
    }
  });

  it('walks back up when the reader scrolls back', () => {
    const down = diggerPose({ ...BASE, scrollY: 2000 }).y;
    const up = diggerPose({ ...BASE, scrollY: 200 }).y;
    expect(up).toBeLessThan(down);
  });

  it('holds the start position when there is no room to travel', () => {
    const pose = diggerPose({
      ...BASE,
      scrollY: BASE.maxScroll,
      diggerHeight: 2000,
    });
    expect(pose.y).toBeCloseTo(800 * 0.34);
  });

  it('digs mid-cycle and rests at cycle boundaries', () => {
    const mid = diggerPose({ ...BASE, scrollY: 120 });
    const edge = diggerPose({ ...BASE, scrollY: 240 });
    expect(mid.boom).toBeLessThan(0);
    expect(mid.dust).toBeGreaterThan(0);
    expect(edge.boom).toBeCloseTo(0);
    expect(edge.dust).toBeCloseTo(0);
  });

  it('freezes the dig but keeps the travel under reduced motion', () => {
    const pose = diggerPose({ ...BASE, scrollY: 120, reducedMotion: true });
    expect(pose.boom).toBe(0);
    expect(pose.stick).toBe(0);
    expect(pose.bucket).toBe(0);
    expect(pose.dust).toBe(0);
    expect(pose.track).toBe(0);
    expect(pose.y).toBeGreaterThan(800 * 0.34);
  });
});
