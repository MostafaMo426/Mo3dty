// Breakpoint rules, enforced: the token file holds the canonical pixel
// breakpoints; every media query in the codebase is expressed in em and
// must equal one of them (px / 16). No stylesheet may use a pixel media
// query outside tokens.css.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS = join(SRC, 'styles', 'tokens.css');

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (entry.endsWith('.css')) yield path;
  }
}

const tokensCss = readFileSync(TOKENS, 'utf8');
const breakpointsPx = [...tokensCss.matchAll(/--bp-\d+:\s*(\d+)px/g)].map((m) =>
  Number(m[1]),
);
const allowedEm = new Set(breakpointsPx.map((px) => px / 16));

// Width features inside @media preludes: (min-width: 48em), (width < 48em)…
const MEDIA_WIDTH = /@media[^{]*\((?:min-|max-)?width\s*[:<>=]+\s*([\d.]+)(px|em)/g;

describe('breakpoint tokens', () => {
  it('defines all thirteen canonical breakpoints', () => {
    expect(breakpointsPx.sort((a, b) => a - b)).toEqual([
      320, 360, 390, 430, 768, 834, 1024, 1216, 1280, 1440, 1920, 2560,
      3840,
    ]);
  });

  it('no stylesheet uses a pixel media query outside tokens.css', () => {
    const offenders: string[] = [];
    for (const file of walk(SRC)) {
      if (file === TOKENS) continue;
      for (const match of readFileSync(file, 'utf8').matchAll(MEDIA_WIDTH)) {
        if (match[2] === 'px') offenders.push(`${file}: ${match[0]}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('every em media width equals a token breakpoint', () => {
    const offenders: string[] = [];
    for (const file of walk(SRC)) {
      for (const match of readFileSync(file, 'utf8').matchAll(MEDIA_WIDTH)) {
        if (match[2] === 'em' && !allowedEm.has(Number(match[1]))) {
          offenders.push(`${file}: ${match[0]}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
