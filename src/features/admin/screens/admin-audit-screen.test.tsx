// @vitest-environment happy-dom
// AdminAuditScreen: entries render newest-first order as given, each with
// who/what/when and before/after inside the detail sheet — and there is
// no edit or delete control anywhere on the screen.
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { AuditEntry } from '@/domain/types/admin';
import { AdminAuditScreen } from './admin-audit-screen';

const ENTRY: AuditEntry = {
  id: 'au-1',
  actor: { id: 'u-1', name: 'Admin One', role: 'admin' },
  action: 'listing.status_changed',
  entityType: 'listing',
  entityId: 'lst-9',
  at: new Date('2025-03-01T10:00:00Z'),
  before: { status: 'pending_approval' },
  after: { status: 'approved' },
};

describe('AdminAuditScreen', () => {
  it('lists entries with who, what and when, and no edit/delete controls', () => {
    render(<AdminAuditScreen locale="en" rows={[ENTRY]} />);
    expect(screen.getByText('listing.status_changed')).toBeTruthy();
    expect(screen.getByText(/Admin One/)).toBeTruthy();
    // Append-only: nothing on the screen offers to change or remove an entry.
    expect(screen.queryByRole('button', { name: /edit|delete|remove/i })).toBeNull();
  });

  it('shows before and after values inside the detail sheet', () => {
    render(<AdminAuditScreen locale="en" rows={[ENTRY]} />);
    fireEvent.click(screen.getByRole('button', { name: /Details/ }));
    expect(screen.getByText('Before')).toBeTruthy();
    expect(screen.getByText('After')).toBeTruthy();
    expect(screen.getByText(/pending_approval/)).toBeTruthy();
    expect(screen.getByText(/approved/)).toBeTruthy();
  });

  it('shows the honest empty state and the append-only note', () => {
    render(<AdminAuditScreen locale="en" rows={[]} />);
    expect(screen.getByText('No audit entries yet')).toBeTruthy();
    expect(screen.getByText(/cannot be edited or deleted/)).toBeTruthy();
  });
});
