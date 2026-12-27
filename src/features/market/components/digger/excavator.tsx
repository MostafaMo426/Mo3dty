// Excavator: the digger drawn entirely as inline SVG paths — boom,
// stick, bucket, cab, beacon and tracks, no image, no asset file, no
// icon font. Every colour comes from the palette the caller passes
// (excavator-palettes.ts) through CSS variables, so a theme toggle
// repaints the machine with no reload. Two drivers share the drawing:
// mode 'loop' (the intro) runs the moving parts on a 4s CSS loop that
// returns to its first frame; mode 'scroll' (the landing digger) reads
// scroll-scrubbed custom properties (--dig-*) and runs no animation.
// Under prefers-reduced-motion every animation is switched off and the
// machine holds one static pose. The viewBox keeps the drawing's full
// height (480x320, feet on the bottom edge as before) but crops the
// empty side margins (22..438 of the artwork) so the frame renders at
// the mockup's 1.30:1 instead of 1.50:1 — a crop, not added space.
import type { CSSProperties } from 'react';
import type { ExcavatorPalette } from './excavator-palettes';
import styles from './excavator.module.css';

export function Excavator({
  palette,
  mode = 'loop',
}: {
  palette: ExcavatorPalette;
  /** 'loop' animates on its own; 'scroll' is driven by --dig-* vars. */
  mode?: 'loop' | 'scroll';
}) {
  const scroll = mode === 'scroll';
  const vars = {
    '--exc-bg': palette.bg,
    '--exc-machine': palette.machine,
    '--exc-dark': palette.dark,
    '--exc-glass': palette.glass,
    '--exc-accent': palette.accent,
    '--exc-accent2': palette.accent2,
    '--exc-sand': palette.sand,
    '--exc-sanddark': palette.sanddark,
    '--exc-ground': palette.ground,
    '--exc-line': palette.line,
    '--exc-line-opacity': String(palette.lineOpacity),
    '--exc-line-width': `${palette.lineWidth}px`,
  } as CSSProperties;

  return (
    <svg
      viewBox="22 0 416 320"
      className={scroll ? `${styles.excavator} ${styles.scrollMode}` : styles.excavator}
      style={vars}
      role="img"
      aria-label="Excavator"
    >
      {/* ground — palette ground colour under the machine */}
      <rect
        className={styles.ground}
        x="0"
        y="298"
        width="480"
        height="22"
      />
      <ellipse
        className={styles.groundShade}
        cx="235"
        cy="300"
        rx="165"
        ry="7"
      />
      {/* packed sand the bucket works in */}
      <ellipse
        className={styles.partSanddark}
        cx="130"
        cy="299"
        rx="46"
        ry="6"
      />

      {/* tracks — the only part that wobbles */}
      <g className={scroll ? styles.scrollTracks : styles.tracks}>
        <rect
          className={styles.partDark}
          x="105"
          y="256"
          width="270"
          height="44"
          rx="22"
        />
        {[140, 185, 230, 275, 320, 360].map((x) => (
          <circle
            key={x}
            className={styles.partMachine}
            cx={x}
            cy="278"
            r="6"
          />
        ))}
      </g>

      {/* upperstructure: hull, hood, cab — sits still while the arm works */}
      <g>
        <path
          className={styles.partMachine}
          d="M140,256 L140,206 Q140,192 158,192 L330,192 L356,214 L356,256 Z"
        />
        <rect
          className={styles.partAccent2}
          x="238"
          y="206"
          width="8"
          height="34"
          rx="2"
        />
        <rect
          className={styles.partAccent2}
          x="254"
          y="206"
          width="8"
          height="34"
          rx="2"
        />
        <rect
          className={styles.partAccent2}
          x="270"
          y="206"
          width="8"
          height="34"
          rx="2"
        />
        <rect
          className={styles.partAccent2}
          x="330"
          y="200"
          width="26"
          height="56"
          rx="5"
        />
        {/* cab */}
        <path
          className={styles.partMachine}
          d="M148,196 L148,148 Q148,140 158,140 L198,140 L214,162 L214,196 Z"
        />
        <path
          className={styles.partGlass}
          d="M157,151 L193,151 L207,167 L207,188 L159,188 Z"
        />
        <rect
          className={styles.partAccent2}
          x="216"
          y="168"
          width="5"
          height="16"
          rx="2"
        />
        {/* beacon dot on the cab roof */}
        <circle className={styles.partAccent} cx="181" cy="137" r="4.5" />
      </g>

      {/* boom — sweeps 0 to -28deg about its foot at (352,196) */}
      <g className={scroll ? styles.scrollBoom : styles.boom}>
        <path
          className={styles.partMachine}
          d="M352,196 C322,168 304,138 286,94 L304,80 C326,118 348,148 374,174 Z"
        />
        <path
          className={styles.partAccent2}
          d="M352,196 C330,176 316,152 304,124 L314,116 C328,142 342,162 360,180 Z"
        />
        {/* boom foot joint */}
        <circle className={styles.partDark} cx="352" cy="196" r="7" />

        {/* stick — counter-rotates against the boom about (286,90) */}
        <g className={scroll ? styles.scrollStick : styles.stick}>
          <path
            className={styles.partMachine}
            d="M286,90 L176,128 L190,144 L300,106 Z"
          />
          {/* stick joint */}
          <circle className={styles.partDark} cx="286" cy="90" r="6" />

          {/* bucket — tips 0 to 35deg at the end of each sweep */}
          <g className={scroll ? styles.scrollBucket : styles.bucket}>
            <path
              className={styles.partMachine}
              d="M184,132 L126,166 L138,182 L192,150 Z"
            />
            <path
              className={styles.partDark}
              d="M126,166 L112,178 L124,184 L136,174 Z"
            />
            <path
              className={styles.partDark}
              d="M138,182 L128,196 L140,200 L150,188 Z"
            />
            {/* bucket joint */}
            <circle className={styles.partDark} cx="184" cy="134" r="6" />
            {/* three dirt particles drop from the bucket lip and fade */}
            <circle className={`${styles.partSand} ${scroll ? styles.scrollDirt1 : styles.dirt1}`} cx="140" cy="172" r="4" />
            <circle className={`${styles.partSand} ${scroll ? styles.scrollDirt2 : styles.dirt2}`} cx="152" cy="176" r="3.4" />
            <circle className={`${styles.partSand} ${scroll ? styles.scrollDirt3 : styles.dirt3}`} cx="132" cy="180" r="3" />
          </g>
        </g>
      </g>
    </svg>
  );
}
