// BrandMark: the standalone mark — a hexagonal nut, the equipment glyph.
// Drawn as SVG paths in currentColor so it inherits the token colour of
// whatever surface it sits on; legible from 24px up. The path data is
// exported so dividers, badges and empty states reuse the same geometry.
import type { SVGProps } from 'react';

/** Outer hexagon + inner hexagonal hole (24x24 grid, evenodd fill). */
export const MARK_PATH =
  'M12 2 L20.66 7 L20.66 17 L12 22 L3.34 17 L3.34 7 Z ' +
  'M12 8 L15.46 10 L15.46 14 L12 16 L8.54 14 L8.54 10 Z';

/** Stroke-only outline of the same geometry, for draw-on animations. */
export const MARK_OUTLINE =
  'M12 2 L20.66 7 L20.66 17 L12 22 L3.34 17 L3.34 7 Z ' +
  'M12 8 L15.46 10 L15.46 14 L12 16 L8.54 14 L8.54 10 Z';

export interface BrandMarkProps extends SVGProps<SVGSVGElement> {
  /** Rendered edge length in px; defaults to the header size (24). */
  size?: number;
  /** Accessible name; omit when the mark is decorative (aria-hidden). */
  label?: string;
}

export function BrandMark({ size = 24, label, ...rest }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      fillRule="evenodd"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    >
      <path d={MARK_PATH} />
    </svg>
  );
}
