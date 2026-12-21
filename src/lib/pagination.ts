// Pagination window: decides which page numbers a control draws so a
// 50-page result never renders 50 buttons. Framework-free and tested.
export type PageItem = number | 'ellipsis';

/**
 * Returns the page items to render: always first and last, a window of
 * `radius` pages around the current one, and 'ellipsis' for gaps.
 */
export function pageWindow(page: number, totalPages: number, radius = 1): PageItem[] {
  if (totalPages <= 0) return [];
  const current = Math.min(Math.max(page, 1), totalPages);
  const pages = new Set<number>([1, totalPages]);
  for (let n = current - radius; n <= current + radius; n += 1) {
    if (n >= 1 && n <= totalPages) pages.add(n);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const items: PageItem[] = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) items.push('ellipsis');
    items.push(sorted[i]);
  }
  return items;
}
