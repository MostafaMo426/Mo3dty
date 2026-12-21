// @vitest-environment happy-dom
// ErrorState: the retry action must call onRetry; EmptyState must render
// its title and optional action without inventing data.
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button';
import { EmptyState, ErrorState } from './feedback';

describe('ErrorState', () => {
  it('announces itself with role=alert and retries on click', () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Failed" message="Try again" retryLabel="Retry" onRetry={onRetry} />);
    expect(screen.getByRole('alert').textContent).toContain('Failed');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('omits the retry button when no handler is given', () => {
    render(<ErrorState title="Failed" retryLabel="Retry" />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('EmptyState', () => {
  it('renders title, description and action', () => {
    render(
      <EmptyState
        title="Nothing yet"
        description="Start here"
        action={<Button>Create</Button>}
      />,
    );
    expect(screen.getByText('Nothing yet')).toBeTruthy();
    expect(screen.getByText('Start here')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Create' })).toBeTruthy();
  });
});
