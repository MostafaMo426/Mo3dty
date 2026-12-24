// Landscape tour card, enforced in CSS: on short viewports (phone
// landscape, under ~28em tall) the step body must be fully rendered —
// readable without an inner scroller — while the card stays compact
// enough to leave a clear band for the spotlighted target. These rules
// read the stylesheet itself, so a regression that reintroduces a
// height cap or an overflow scroller fails here even though layout can
// only be measured in a real browser.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), 'walkthrough.module.css'),
  'utf8',
);

// The declarations inside the `@media (height < 28em)` block.
function shortViewportBlock(): string {
  const start = css.indexOf('@media (height < 28em)');
  expect(start).toBeGreaterThan(-1);
  const open = css.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    if (css[i] === '}') {
      depth--;
      if (depth === 0) return css.slice(open + 1, i);
    }
  }
  throw new Error('unclosed media block');
}

function ruleBody(block: string, selector: string): string {
  const re = new RegExp(`${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`, 's');
  const m = block.match(re);
  expect(m, `expected a ${selector} rule in the short-viewport block`).not.toBeNull();
  return m![1];
}

describe('short-viewport tour card', () => {
  const block = shortViewportBlock();

  it('never caps the card height — the body cannot be squeezed to zero', () => {
    const tour = ruleBody(block, '.tour');
    expect(tour).not.toMatch(/max-height/);
    expect(tour).not.toMatch(/height\s*:/);
  });

  it('never hides or scrolls the step body', () => {
    const live = ruleBody(block, '.tourLive');
    const body = ruleBody(block, '.tourBody');
    for (const decl of [live, body]) {
      expect(decl).not.toMatch(/overflow/);
      expect(decl).not.toMatch(/display\s*:\s*none/);
      expect(decl).not.toMatch(/height\s*:/);
      expect(decl).not.toMatch(/max-height/);
    }
  });

  it('keeps every part of the card visible: head, step text and nav', () => {
    for (const selector of ['.tourHead', '.tourLive', '.tourNav']) {
      expect(block).toContain(`${selector.replace('.', '.')} `);
    }
    expect(ruleBody(block, '.tour')).toMatch(/grid-template-areas/);
  });
});
