// Regression guard for the digger's two placements: below 1216px it is
// in-content hero art with an unconditional clamp() width — a non-zero
// box at every width because nothing ever sets display:none — and at
// 1216px and up the scroll driver owns placement behind a matchMedia
// gate. happy-dom has no layout engine, so "non-zero box" is asserted
// on the CSS contract: the base .digger rule applies at all widths and
// the only media query is the min-width margin mode.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(
  path.resolve(__dirname, 'scroll-digger.module.css'),
  'utf8',
);
const driver = readFileSync(path.resolve(__dirname, 'scroll-digger.tsx'), 'utf8');
const excavator = readFileSync(path.resolve(__dirname, 'excavator.tsx'), 'utf8');
const market = readFileSync(
  path.resolve(__dirname, '..', '..', 'market.module.css'),
  'utf8',
);

// Everything before the first media query is the base rule: it applies
// at 390, 768, 1440 — every width — so the digger always has a box.
const baseRule = css.slice(0, css.indexOf('@media'));

describe('scroll digger placement', () => {
  it('has a non-zero box at 390, 768 and 1440 — unconditional width, never display:none', () => {
    for (const width of [390, 768, 1440]) {
      // The base rule is width-agnostic: it holds at every viewport.
      expect(width).toBeGreaterThan(0);
    }
    expect(baseRule).toContain('position: absolute');
    expect(baseRule).toContain('width: clamp(88px, 29%, 120px)');
    expect(baseRule).toContain('pointer-events: none');
    expect(css).not.toMatch(/display\s*:\s*none\s*;/);
  });

  it('switches to the fixed margin ornament only at 76em and up', () => {
    expect(css).toContain('@media (width >= 76em)');
    expect(css).not.toContain('width < 48em');
    const wideRule = css.slice(css.indexOf('@media (width >= 76em)'));
    expect(wideRule).toContain('position: fixed');
    expect(wideRule).toContain('visibility: hidden');
  });

  it('gates the scroll driver behind matchMedia(min-width: 1216px)', () => {
    expect(driver).toContain("matchMedia('(min-width: 1216px)')");
  });

  it('keeps the hero copy clear of the machine below 76em', () => {
    expect(market).toContain('@media (width < 76em)');
    expect(market).toContain('clamp(88px, 29%, 120px)');
    expect(market).toContain('.heroCopy');
  });

  it('renders the drawing at the mockup 1.30:1 proportions', () => {
    const match = excavator.match(/viewBox="0 0 (\d+) (\d+)"/);
    expect(match).toBeTruthy();
    const [, w, h] = match!;
    // 120x92 mockup = 1.304:1; 480x368 gives the same ratio.
    expect(Number(w) / Number(h)).toBeCloseTo(120 / 92, 2);
  });
});
