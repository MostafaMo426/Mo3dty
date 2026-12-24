// Excavator palettes: the only place the intro digger's colours live.
// Exactly two — palette 1 paints the machine in dark mode, palette 3 in
// light mode, matching the excavator preview the owner supplied. The
// unused palette from that preview is dropped on purpose, and nothing
// switches palettes by hand: the drawing reads whichever matches the
// site theme.
export interface ExcavatorPalette {
  /** Main machine colour — the big hull, cab frame and boom. */
  body: string;
  /** Shadow panels, hood vents and the stick. */
  shade: string;
  /** Cab glazing. */
  glass: string;
  /** Track frames and the bucket. */
  track: string;
  /** Wheel hubs and small accents. */
  wheel: string;
  /** Loose dirt the bucket drops. */
  dirt: string;
}

export const EXCAVATOR_PALETTES = {
  /** Palette 1 — dark mode. */
  dark: {
    body: '#FFC53D',
    shade: '#C98F1B',
    glass: '#1E2A38',
    track: '#17181C',
    wheel: '#2E3238',
    dirt: '#8A6420',
  },
  /** Palette 3 — light mode. */
  light: {
    body: '#E8A400',
    shade: '#B97E00',
    glass: '#BFD9E8',
    track: '#3A3F46',
    wheel: '#59616B',
    dirt: '#A97B1E',
  },
} as const satisfies Record<string, ExcavatorPalette>;

export type ExcavatorPaletteName = keyof typeof EXCAVATOR_PALETTES;
