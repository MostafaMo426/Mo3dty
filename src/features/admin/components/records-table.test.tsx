// @vitest-environment happy-dom
// RecordsTable: the shared admin read surface — search narrows rows, the
// filter select narrows by value, and a row's Details button opens the
// Sheet with that record's fields. Empty data shows the real empty state.
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RecordsTable, type AdminRow } from './records-table';

const LABELS = {
  searchLabel: 'Search',
  searchPlaceholder: 'Search…',
  filterLabel: 'Status',
  filterAll: 'All',
  detailsOpen: 'Details',
  detailsClose: 'Close',
  emptyTitle: 'Nothing here yet',
  emptyDescription: 'Records appear later.',
  noMatches: 'No matches.',
};

const ROWS: AdminRow[] = [
  {
    id: 'r1',
    searchText: 'Alpha machine Cairo',
    filterValue: 'approved',
    cells: ['Alpha machine', 'Cairo', 'Approved'],
    detailTitle: 'Alpha machine',
    detail: [
      { label: 'City', value: 'Cairo' },
      { label: 'Price', value: 'EGP 500.00' },
    ],
  },
  {
    id: 'r2',
    searchText: 'Beta machine Giza',
    filterValue: 'draft',
    cells: ['Beta machine', 'Giza', 'Draft'],
    detailTitle: 'Beta machine',
    detail: [{ label: 'City', value: 'Giza' }],
  },
];

const FILTERS = [
  { value: 'approved', label: 'Approved' },
  { value: 'draft', label: 'Draft' },
];

function renderTable(rows: AdminRow[] = ROWS) {
  return render(
    <RecordsTable
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'city', label: 'City' },
        { key: 'status', label: 'Status' },
      ]}
      rows={rows}
      filterOptions={FILTERS}
      labels={LABELS}
    />,
  );
}

describe('RecordsTable', () => {
  it('shows every row, then narrows by search text', () => {
    renderTable();
    expect(screen.getByText('Alpha machine')).toBeTruthy();
    expect(screen.getByText('Beta machine')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Search'), {
      target: { value: 'giza' },
    });
    expect(screen.queryByText('Alpha machine')).toBeNull();
    expect(screen.getByText('Beta machine')).toBeTruthy();
  });

  it('narrows by the filter select', () => {
    renderTable();
    fireEvent.change(screen.getByLabelText('Status'), {
      target: { value: 'draft' },
    });
    expect(screen.queryByText('Alpha machine')).toBeNull();
    expect(screen.getByText('Beta machine')).toBeTruthy();
  });

  it('opens the detail sheet with the row fields', () => {
    renderTable();
    fireEvent.click(screen.getByRole('button', { name: 'Details: Alpha machine' }));
    const dialog = document.querySelector('dialog');
    expect(dialog?.open).toBe(true);
    expect(screen.getByText('EGP 500.00')).toBeTruthy();
    expect(screen.getByText('Cairo', { selector: 'dd' })).toBeTruthy();
  });

  it('shows the real empty state when there are no rows', () => {
    renderTable([]);
    expect(screen.getByText('Nothing here yet')).toBeTruthy();
    expect(screen.getByText('Records appear later.')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });
});
