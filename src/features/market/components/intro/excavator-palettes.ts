// Excavator palettes: the only place the intro digger's colours live.
// Exactly two — palette 1 paints the machine in dark mode, palette 3 in
// light mode, taken verbatim from the owner's excavator preview. The
// unused palette from that preview is dropped on purpose, and nothing
// switches palettes by hand: the drawing reads whichever matches the
// site theme. Both palettes share the same ten colour slots; only the
// values change.
export interface ExcavatorPalette {
  /** Scene background behind the machine. */
  bg: string;
  /** Main machine colour — body, cab, boom, stick, bucket. */
  machine: string;
  /** Tracks, wheels and joints. */
  dark: string;
  /** Cab glazing. */
  glass: string;
  /** Beacon dot on the cab roof. */
  accent: string;
  /** Panels on the body and boom. */
  accent2: string;
  /** Loose dirt the bucket drops. */
  sand: string;
  /** Packed sand at the bucket lip. */
  sanddark: string;
  /** Ground line and shadow. */
  ground: string;
  /** Outline stroke colour. */
  line: string;
  /** Outline stroke opacity — differs per palette. */
  lineOpacity: number;
  /** Outline stroke width — 2.2 in both palettes. */
  lineWidth: number;
}

export const EXCAVATOR_PALETTES = {
  /** Palette 1 — dark mode. */
  dark: {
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
  },
  /** Palette 3 — light mode. */
  light: {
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
  },
} as const satisfies Record<string, ExcavatorPalette>;

export type ExcavatorPaletteName = keyof typeof EXCAVATOR_PALETTES;
