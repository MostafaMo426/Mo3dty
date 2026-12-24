// Excavator: the first-visit intro's digger, drawn entirely as inline
// SVG paths — boom, stick, bucket, cab and tracks, no image, no asset
// file, no icon font. Every fill comes from the palette the caller
// passes (excavator-palettes.ts) through CSS variables, so a theme
// toggle repaints the machine with no reload. The moving parts are
// plain <g> groups animated by excavator.module.css; under
// prefers-reduced-motion every animation is switched off and the
// machine holds one static pose.
import type { CSSProperties } from 'react';
import type { ExcavatorPalette } from './excavator-palettes';
import styles from './excavator.module.css';

export function Excavator({ palette }: { palette: ExcavatorPalette }) {
  const vars = {
    '--exc-body': palette.body,
    '--exc-shade': palette.shade,
    '--exc-glass': palette.glass,
    '--exc-track': palette.track,
    '--exc-wheel': palette.wheel,
    '--exc-dirt': palette.dirt,
  } as CSSProperties;

  return (
    <svg
      viewBox="0 0 480 320"
      className={styles.excavator}
      style={vars}
      role="img"
      aria-label="Excavator"
    >
      {/* ground shadow — palette track colour at low opacity */}
      <ellipse
        className={styles.ground}
        cx="240"
        cy="304"
        rx="160"
        ry="7"
      />

      {/* tracks — the only part that wobbles */}
      <g className={styles.tracks}>
        <rect
          className={styles.partTrack}
          x="105"
          y="256"
          width="270"
          height="44"
          rx="22"
        />
        {[140, 185, 230, 275, 320, 360].map((x) => (
          <circle
            key={x}
            className={styles.partWheel}
            cx={x}
            cy="278"
            r="6"
          />
        ))}
      </g>

      {/* upperstructure: hull, hood, cab — sits still while the arm works */}
      <g>
        <path
          className={styles.partBody}
          d="M140,256 L140,206 Q140,192 158,192 L330,192 L356,214 L356,256 Z"
        />
        <rect
          className={styles.partShade}
          x="238"
          y="206"
          width="8"
          height="34"
          rx="2"
        />
        <rect
          className={styles.partShade}
          x="254"
          y="206"
          width="8"
          height="34"
          rx="2"
        />
        <rect
          className={styles.partShade}
          x="270"
          y="206"
          width="8"
          height="34"
          rx="2"
        />
        <rect
          className={styles.partShade}
          x="330"
          y="200"
          width="26"
          height="56"
          rx="5"
        />
        {/* cab */}
        <path
          className={styles.partBody}
          d="M148,196 L148,148 Q148,140 158,140 L198,140 L214,162 L214,196 Z"
        />
        <path
          className={styles.partGlass}
          d="M157,151 L193,151 L207,167 L207,188 L159,188 Z"
        />
        <rect
          className={styles.partShade}
          x="216"
          y="168"
          width="5"
          height="16"
          rx="2"
        />
      </g>

      {/* boom — sweeps 0 to -28deg about its foot at (352,196) */}
      <g className={styles.boom}>
        <path
          className={styles.partBody}
          d="M352,196 C322,168 304,138 286,94 L304,80 C326,118 348,148 374,174 Z"
        />
        <path
          className={styles.partShade}
          d="M352,196 C330,176 316,152 304,124 L314,116 C328,142 342,162 360,180 Z"
        />

        {/* stick — counter-rotates against the boom about (286,90) */}
        <g className={styles.stick}>
          <path
            className={styles.partShade}
            d="M286,90 L176,128 L190,144 L300,106 Z"
          />

          {/* bucket — tips 0 to 35deg at the end of each sweep */}
          <g className={styles.bucket}>
            <path
              className={styles.partTrack}
              d="M184,132 L126,166 L138,182 L192,150 Z"
            />
            <path
              className={styles.partWheel}
              d="M126,166 L112,178 L124,184 L136,174 Z"
            />
            <path
              className={styles.partWheel}
              d="M138,182 L128,196 L140,200 L150,188 Z"
            />
            {/* three dirt particles drop from the bucket lip and fade */}
            <circle className={`${styles.partDirt} ${styles.dirt1}`} cx="140" cy="172" r="4" />
            <circle className={`${styles.partDirt} ${styles.dirt2}`} cx="152" cy="176" r="3.4" />
            <circle className={`${styles.partDirt} ${styles.dirt3}`} cx="132" cy="180" r="3" />
          </g>
        </g>
      </g>
    </svg>
  );
}
