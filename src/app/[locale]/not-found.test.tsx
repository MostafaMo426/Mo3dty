// @vitest-environment happy-dom
// The localized not-found boundary: missing listings render the real
// empty-state UI inside the shell, in the route's locale, with a link
// back home that keeps the locale prefix.
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const locale = vi.hoisted(() => ({ value: 'ar' as 'ar' | 'en' }));
vi.mock('next/navigation', () => ({
  useParams: () => ({ locale: locale.value }),
}));

import NotFound from './not-found';

describe('locale not-found', () => {
  it('renders the Arabic empty state with a home link', () => {
    locale.value = 'ar';
    render(<NotFound />);
    expect(screen.getByText('الصفحة غير موجودة')).toBeTruthy();
    const link = screen.getByRole('link', { name: 'العودة للرئيسية' });
    expect(link.getAttribute('href')).toBe('/');
  });

  it('renders the English empty state under /en', () => {
    locale.value = 'en';
    render(<NotFound />);
    expect(screen.getByText('Page not found')).toBeTruthy();
    const link = screen.getByRole('link', { name: 'Back to home' });
    expect(link.getAttribute('href')).toBe('/en');
  });
});
