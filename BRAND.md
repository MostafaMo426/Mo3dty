# BRAND.md — the «مُعدتي» identity

The working name is temporary. It lives in exactly one place:
`src/lib/app-name.json` (`name`, `nameLatin`), re-exported as
`APP_NAME`/`APP_NAME_LATIN` by `src/lib/app-name.ts`. Every visible use —
page title, metadata, header mark label, footer, emails — reads that
constant, and the brand generator reads the same JSON. The wordmark is
SVG path data generated from the name, so a rename means: edit the JSON,
re-run the generator, done.

## The mark

A hexagonal nut — the equipment glyph — drawn on a 24×24 grid in
`src/brand/brand-mark.tsx` (`MARK_PATH`, `MARK_OUTLINE`). It must stay
legible at 24px: bold strokes, no detail finer than ~2px, no text.

- Header: 24–28px, `currentColor`.
- Favicon / app icon: the mark inside a yellow rounded tile
  (`public/brand/favicon.svg`, mirrored at `src/app/icon.svg`).
- Splash and empty states: 64–96px.
- The mark's geometry is reused in dividers, badges and empty states —
  import `MARK_PATH`/`MARK_OUTLINE`, never redraw it.

## The wordmark

`src/brand/wordmark-paths.ts` is **generated** — do not edit by hand.
It converts the name to SVG paths (Dubai Bold via `opentype.js`,
Arabic reshaped to presentation forms via `arabic-reshaper`), so the
wordmark renders identically with webfonts blocked. Both `ar` and
`latin` variants exist (`BrandWordmark`, `BrandLockup` in
`src/brand/brand-lockup.tsx`).

Regenerate with Dubai Bold installed, pointing the script at the font:

```
BRAND_FONT_PATH=/path/to/Dubai-Bold.ttf node scripts/brand/generate-brand-assets.mjs
# or: node scripts/brand/generate-brand-assets.mjs /path/to/Dubai-Bold.ttf
```

`BRAND_FONT_PATH` (or the first argument) is required on machines
without the font at the Windows fallback path; the script exits with a
clear error naming the file it looked for.

## Files

- `src/brand/` — React components: `BrandMark`, `BrandLockup`,
  `BrandWordmark`, `BrandScroll`.
- `public/brand/` — standalone SVG assets: `mark.svg`, `wordmark.svg`,
  `wordmark-latin.svg`, `lockup-light.svg` (for light backgrounds),
  `lockup-dark.svg` (for dark backgrounds), `favicon.svg`.
- `src/app/icon.svg` — the favicon Next serves.

The public SVGs carry the canonical token hexes (`#FFC53D`, `#191914`,
`#F4F4EE`) because image files cannot read CSS variables — they are the
only place colour literals may appear outside `tokens.css`, and they
must be regenerated if the palette changes. There is exactly one yellow;
never introduce a second.

## Rules — may

- Scale the mark proportionally; it is legible from 24px upward.
- Recolour via `currentColor`/token variables in components.
- Use the lockups on light or dark surfaces as named.
- Animate with `prefers-reduced-motion` respected (see `BrandScroll`).

## Rules — may not

- No live text as the wordmark — paths only.
- No stretching, rotating, outlining, adding shadows or gradients to
  the mark.
- No recolouring outside the token palette; never white on yellow —
  always `--color-on-yellow` (near-black) on `--color-yellow`.
- No second yellow, no colour literals in components.
- No editing `wordmark-paths.ts` or the public SVGs by hand.

## Type and spacing

- Type pair: IBM Plex Sans Arabic (`--font-ar`) and IBM Plex Sans
  (`--font-latin`), self-hosted via `next/font` in `src/app/layout.tsx`.
- Scale: `--text-xs` … `--text-display`; spacing: `--space-1` …
  `--space-8`. All live in `src/styles/tokens.css`.
