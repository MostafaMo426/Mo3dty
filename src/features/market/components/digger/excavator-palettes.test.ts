// Excavator palettes: exactly two exist — palette 1 for dark mode,
// palette 3 for light mode — with the owner's exact values. The test
// pins every slot so a single changed hex fails here.
import { describe, expect, it } from 'vitest';
import { EXCAVATOR_PALETTES } from './excavator-palettes';

describe('excavator palettes', () => {
  it('has exactly two palettes: dark and light', () => {
    expect(Object.keys(EXCAVATOR_PALETTES).sort()).toEqual(['dark', 'light']);
  });

  it('dark palette matches the supplied values exactly', () => {
    expect(EXCAVATOR_PALETTES.dark).toEqual({
      bg: '#14161A',
      machine: '#2E343C',
      dark: '#1A1E24',
      glass: '#46545F',
      accent: '#F5A524',
      accent2: '#B4740E',
      sand: '#E0A85A',
      sanddark: '#B98236',
      ground: '#222931',
      line: '#05070A',
      lineOpacity: 0.5,
      lineWidth: 2.2,
    });
  });

  it('light palette matches the supplied values exactly', () => {
    expect(EXCAVATOR_PALETTES.light).toEqual({
      bg: '#F7F2E9',
      machine: '#FFFFFF',
      dark: '#E2D8C6',
      glass: '#B9CBD4',
      accent: '#D98F2B',
      accent2: '#A96A18',
      sand: '#E5B76F',
      sanddark: '#B9873C',
      ground: '#E9E0CF',
      line: '#23262B',
      lineOpacity: 0.9,
      lineWidth: 2.2,
    });
  });
});
