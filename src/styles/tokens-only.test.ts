// Regression guard for the tokens-only rule: no colour literal (hex, rgb,
// hsl) may exist in src/ outside src/styles/tokens.css — plus one
// sanctioned exception: the excavator palettes shared by the intro and
// the scroll digger, a named config beside the drawing (tasks 1.19/1.20)
// whose whole job is to hold palette colours. Test files are excluded
// because they contain the patterns they search for.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_DIR = path.resolve(__dirname, '..');
const TOKEN_FILE = path.join(SRC_DIR, 'styles', 'tokens.css');
const PALETTE_FILE = path.join(
  SRC_DIR,
  'features',
  'market',
  'components',
  'digger',
  'excavator-palettes.ts',
);
const ALLOWED_COLOUR_FILES = new Set([TOKEN_FILE, PALETTE_FILE]);
const SCANNED_EXTENSIONS = new Set(['.css', '.ts', '.tsx']);
const COLOUR_LITERAL = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/;

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (
      SCANNED_EXTENSIONS.has(path.extname(entry)) &&
      !/\.(test|spec)\.[tj]sx?$/.test(entry)
    ) {
      files.push(full);
    }
  }
  return files;
}

describe('colour literals', () => {
  it('exist only inside the token file', () => {
    const offenders = collectSourceFiles(SRC_DIR)
      .filter((file) => !ALLOWED_COLOUR_FILES.has(file))
      .filter((file) => COLOUR_LITERAL.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
