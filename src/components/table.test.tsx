// @vitest-environment happy-dom
// Table states: the empty state and the error state must each replace the
// rows, and the error retry must be reachable.
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Table } from './table';

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'price', label: 'Price' },
];

describe('Table', () => {
  it('shows the empty label instead of rows when rows is empty', () => {
    render(<Table columns={columns} rows={[]} emptyLabel="Nothing here" />);
    expect(screen.getByText('Nothing here')).toBeTruthy();
    expect(screen.queryByRole('cell', { name: 'Excavator' })).toBeNull();
  });

  it('renders rows when present', () => {
    render(<Table columns={columns} rows={[['Excavator', '500']]} emptyLabel="Nothing" />);
    expect(screen.getByRole('cell', { name: 'Excavator' })).toBeTruthy();
  });

  it('shows the error state with a working retry', () => {
    const onRetry = vi.fn();
    render(
      <Table
        columns={columns}
        rows={[]}
        emptyLabel="Nothing here"
        error={{ message: 'Load failed', retryLabel: 'Retry', onRetry }}
      />,
    );
    expect(screen.getByRole('alert').textContent).toContain('Load failed');
    expect(screen.queryByText('Nothing here')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
