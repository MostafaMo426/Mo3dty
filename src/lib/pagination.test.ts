// Tests for the pagination window helper.
import { describe, expect, it } from 'vitest';
import { pageWindow } from './pagination';

describe('pageWindow', () => {
  it('returns nothing for zero pages', () => {
    expect(pageWindow(1, 0)).toEqual([]);
  });

  it('lists every page when there are few', () => {
    expect(pageWindow(2, 5)).toEqual([1, 2, 3, 'ellipsis', 5]);
  });

  it('keeps first and last with ellipses at both ends', () => {
    expect(pageWindow(25, 50)).toEqual([1, 'ellipsis', 24, 25, 26, 'ellipsis', 50]);
  });

  it('never emits a double ellipsis', () => {
    const items = pageWindow(10, 30);
    expect(items).toEqual([1, 'ellipsis', 9, 10, 11, 'ellipsis', 30]);
    for (let i = 1; i < items.length; i += 1) {
      expect(items[i] === 'ellipsis' && items[i - 1] === 'ellipsis').toBe(false);
    }
  });

  it('clamps a page outside the range', () => {
    expect(pageWindow(99, 10)).toEqual([1, 'ellipsis', 9, 10]);
  });
});
