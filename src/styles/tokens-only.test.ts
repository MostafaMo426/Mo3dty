// Regression guard for the tokens-only rule: no colour literal (hex, rgb,
// hsl) may exist in src/ outside src/styles/tokens.css. Test files are
// excluded because they contain the patterns they search for.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_DIR = path.resolve(__dirname, '..');
const TOKEN_FILE = path.join(SRC_DIR, 'styles', 'tokens.css');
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
      .filter((file) => file !== TOKEN_FILE)
      .filter((file) => COLOUR_LITERAL.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
