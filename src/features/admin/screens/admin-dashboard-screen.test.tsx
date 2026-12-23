// @vitest-environment happy-dom
// AdminDashboardScreen: the online-now figure comes straight from the
// overview prop — the screen computes nothing itself — and renders as a
// plain stat (no link), first in the grid, including an honest zero.
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AdminOverview } from '../admin-data';
import { AdminDashboardScreen } from './admin-dashboard-screen';

function overview(overrides: Partial<AdminOverview> = {}): AdminOverview {
  return {
    onlineNow: 0,
    users: 3,
    listings: 5,
    bookings: 7,
    contracts: 4,
    auditEntries: 9,
    ...overrides,
  };
}

describe('AdminDashboardScreen', () => {
  it('renders the online-now count it is given, as a plain stat', () => {
    render(<AdminDashboardScreen locale="en" overview={overview({ onlineNow: 12 })} />);
    const label = screen.getByText('Online now');
    const stat = label.parentElement as HTMLElement;
    expect(stat.textContent).toContain('12');
    // No section behind it: it must not be a link.
    expect(stat.tagName).not.toBe('A');
    expect(stat.querySelector('a')).toBeNull();
  });

  it('renders an honest zero when nothing is online', () => {
    render(<AdminDashboardScreen locale="en" overview={overview()} />);
    const label = screen.getByText('Online now');
    expect(label.parentElement?.textContent).toContain('0');
  });

  it('renders the section counts as links into their sections', () => {
    render(<AdminDashboardScreen locale="en" overview={overview()} />);
    // The section nav also links to /users — the stat card is the one
    // carrying the count.
    const usersLink = screen
      .getAllByRole('link', { name: /Users/ })
      .find((el) => el.textContent?.includes('3'));
    expect(usersLink?.getAttribute('href')).toBe('/en/admin/users');
  });
});
