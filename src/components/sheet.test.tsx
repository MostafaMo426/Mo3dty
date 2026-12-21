// @vitest-environment happy-dom
// Sheet: built on native <dialog>, so it must render as a modal dialog
// labelled by its heading, close on the platform 'close' event (what
// Escape produces), and close when the backdrop itself is clicked.
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Sheet } from './sheet';

function renderSheet(onClose = vi.fn()) {
  render(
    <Sheet open onClose={onClose} title="Filters" closeLabel="Close">
      <p>Sheet body</p>
    </Sheet>,
  );
  return { onClose, dialog: document.querySelector('dialog') as HTMLDialogElement };
}

describe('Sheet', () => {
  it('renders a modal dialog labelled by its heading', () => {
    const { dialog } = renderSheet();
    expect(dialog).toBeTruthy();
    expect(dialog.open).toBe(true);
    const labelledBy = dialog.getAttribute('aria-labelledby');
    expect(labelledBy).toBeTruthy();
    expect(document.getElementById(labelledBy as string)?.textContent).toBe('Filters');
  });

  it('calls onClose when the dialog closes (Escape path)', () => {
    const { onClose, dialog } = renderSheet();
    fireEvent(dialog, new Event('close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when the backdrop is clicked', () => {
    const { onClose, dialog } = renderSheet();
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not close when the panel inside is clicked', () => {
    const { onClose } = renderSheet();
    fireEvent.click(screen.getByText('Sheet body'));
    expect(onClose).not.toHaveBeenCalled();
  });
});
