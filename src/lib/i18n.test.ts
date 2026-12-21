// Catalog parity test: ar and en must hold exactly the same keys, and no
// catalog may carry an empty value — translate() would otherwise ship a
// silent Arabic fallback or a blank string.
import { describe, expect, it } from 'vitest';
import ar from '@/messages/ar.json';
import en from '@/messages/en.json';

describe('message catalogs', () => {
  it('have exactly the same keys in both languages', () => {
    const arKeys = Object.keys(ar).sort();
    const enKeys = Object.keys(en).sort();
    expect(enKeys).toEqual(arKeys);
  });

  it('have no empty values in either catalog', () => {
    for (const [locale, catalog] of Object.entries({ ar, en })) {
      for (const [key, value] of Object.entries(catalog)) {
        expect(value.trim().length, `${locale}:${key} is empty`).toBeGreaterThan(0);
      }
    }
  });
});
