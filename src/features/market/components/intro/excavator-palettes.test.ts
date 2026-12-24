// Excavator palettes: exactly two exist — palette 1 for dark mode,
// palette 3 for light mode — and every part colour the drawing needs
// is present in both, so a theme toggle can never leave a part
// unpainted.
import { describe, expect, it } from 'vitest';
import { EXCAVATOR_PALETTES } from './excavator-palettes';

const PARTS = [
  'bg',
  'machine',
  'dark',
  'glass',
  'accent',
  'accent2',
  'sand',
  'sanddark',
  'ground',
  'line',
] as const;

describe('excavator palettes', () => {
  it('has exactly two palettes: dark and light', () => {
    expect(Object.keys(EXCAVATOR_PALETTES).sort()).toEqual(['dark', 'light']);
  });

  it('every palette defines every part colour as a hex value', () => {
    for (const palette of Object.values(EXCAVATOR_PALETTES)) {
      for (const part of PARTS) {
        expect(palette[part], part).toMatch(/^#[0-9a-fA-F]{6}$/);
      }
    }
  });

  it('the two palettes actually differ — a repaint is visible', () => {
    expect(EXCAVATOR_PALETTES.dark).not.toEqual(EXCAVATOR_PALETTES.light);
  });
});
