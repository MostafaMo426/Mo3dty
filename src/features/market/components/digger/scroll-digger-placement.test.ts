// Regression guard for the digger's two placements: below 1216px it is
// in-content hero art with an unconditional clamp() width — a non-zero
// box at every width because nothing ever sets display:none — and at
// 1216px and up the scroll driver owns placement behind a matchMedia
// gate. happy-dom has no layout engine and cannot measure a rendered
// box, so the non-zero-box guarantee is asserted on the CSS contract:
// the base .digger rule applies at all widths and the only media query
// is the min-width margin mode.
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
  it('keeps a non-zero box at every width — unconditional width, never display:none', () => {
    expect(baseRule).toContain('position: absolute');
    expect(baseRule).toContain('width: clamp(88px, 29%, 120px)');
    expect(baseRule).toContain('pointer-events: none');
    expect(baseRule).toContain('transform: translateY(50%)');
    expect(css).not.toMatch(/display\s*:\s*none\s*;/);
  });

  it('switches to the fixed margin ornament only at 76em and up', () => {
    expect(css).toContain('@media (width >= 76em)');
    expect(css).not.toContain('width < 48em');
    const wideRule = css.slice(css.indexOf('@media (width >= 76em)'));
    expect(wideRule).toContain('position: fixed');
    expect(wideRule).toContain('visibility: hidden');
    expect(wideRule).toContain('transform: none');
  });

  it('gates the scroll driver behind matchMedia(min-width: 1216px)', () => {
    expect(driver).toContain("matchMedia('(min-width: 1216px)')");
  });

  it('keeps the section below the hero clear of the machine below 76em', () => {
    expect(market).toContain('@media (width < 76em)');
    expect(market).toContain('.ownerStrip');
    // The card stays at the hero's edge (no margin) and its own top
    // padding holds the half-overlap plus the 56px scroll travel.
    const stripStart = market.indexOf('.ownerStrip {', market.indexOf('@media (width < 76em)'));
    const stripRule = market.slice(stripStart, market.indexOf('}', stripStart));
    expect(stripRule).toContain('padding-block-start: calc(var(--space-5) + var(--space-6) + var(--space-8) + var(--space-1))');
    expect(stripRule).not.toContain('margin-block-start');
    // The hero copy runs full width — no indent lane for the machine.
    expect(market).not.toContain('padding-inline-start: calc(clamp(88px');
  });

  it('renders the drawing at the mockup 1.30:1 proportions by cropping, not padding', () => {
    const match = excavator.match(/viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/);
    expect(match).toBeTruthy();;
    const [, x, , w, h] = match!;
    // 120x92 mockup = 1.304:1; the 416x320 window gives the same ratio
    // with the feet still on the bottom edge and no empty space added.
    expect(Number(w) / Number(h)).toBeCloseTo(120 / 92, 2);
    expect(Number(h)).toBe(320);
    expect(Number(x)).toBeGreaterThan(0);
  });
});
