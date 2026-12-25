// @vitest-environment happy-dom
// Walkthrough: auto-opens once per storage key, walks steps with
// spotlight targets, and finish/skip writes the done flag so it never
// opens on its own again; a replay event reopens it.
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { Walkthrough, type TourStep } from './walkthrough';

const steps: TourStep[] = [
  { title: 'Step one', body: 'First body', target: 'alpha' },
  { title: 'Step two', body: 'Second body' },
];

const labels = { skip: 'Skip', back: 'Back', next: 'Next', done: 'Done' };

// The tour opens on the first animation frame after mount.
const tick = () => new Promise((r) => setTimeout(r, 60));

function renderTour(auto = true) {
  return render(
    <div>
      <div data-tour="alpha">target</div>
      <Walkthrough
        steps={steps}
        labels={labels}
        storageKey="test.tour"
        auto={auto}
        replayEvent="test:replay"
      />
    </div>,
  );
}

describe('Walkthrough', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('auto-opens on first visit and spotlights the step target', async () => {
    renderTour();
    expect(await screen.findByText('Step one')).toBeTruthy();
    expect(screen.getByText('1 / 2')).toBeTruthy();
    await tick(); // the spotlight effect flushes after the open render
    expect(document.querySelector('[data-tour="alpha"]')?.className).toContain(
      'tour-spotlight',
    );
  });

  it('stays closed once the storage key is set', async () => {
    window.localStorage.setItem('test.tour', '1');
    renderTour();
    await tick();
    expect(screen.queryByText('Step one')).toBeNull();
  });

  it('auto stays closed when the first step target is absent, replay still opens', async () => {
    // No [data-tour="alpha"] element on the page — the auto tour must
    // not float over nothing, but an explicit replay still works.
    render(
      <Walkthrough
        steps={steps}
        labels={labels}
        storageKey="test.tour"
        auto
        replayEvent="test:replay"
      />,
    );
    await tick();
    expect(screen.queryByText('Step one')).toBeNull();
    expect(window.localStorage.getItem('test.tour')).toBeNull();
    fireEvent(window, new Event('test:replay'));
    // No targeted step exists on the page, so the replay falls back to
    // step one — it still opens either way.
    expect(await screen.findByText('Step one')).toBeTruthy();
  });

  it('does not auto-open when auto is false', async () => {
    renderTour(false);
    await tick();
    expect(screen.queryByText('Step one')).toBeNull();
  });

  it('next advances and done finishes, writing the done flag', async () => {
    renderTour();
    fireEvent.click(await screen.findByRole('button', { name: 'Next' }));
    expect(screen.getByText('Step two')).toBeTruthy();
    // The spotlight moves off the first target.
    expect(
      document.querySelector('[data-tour="alpha"]')?.className,
    ).not.toContain('tour-spotlight');
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByText('Step two')).toBeNull();
    expect(window.localStorage.getItem('test.tour')).toBe('1');
  });

  it('skip closes and marks the tour done', async () => {
    renderTour();
    fireEvent.click(await screen.findByRole('button', { name: 'Skip' }));
    expect(screen.queryByText('Step one')).toBeNull();
    expect(window.localStorage.getItem('test.tour')).toBe('1');
  });

  it('the replay event reopens a finished tour at step one', async () => {
    renderTour();
    fireEvent.click(await screen.findByRole('button', { name: 'Skip' }));
    fireEvent(window, new Event('test:replay'));
    expect(await screen.findByText('Step one')).toBeTruthy();
  });

  it('Escape closes without writing the done flag', async () => {
    renderTour();
    await screen.findByText('Step one');
    fireEvent.keyDown(window, { key: 'Escape' });
    await tick();
    expect(screen.queryByText('Step one')).toBeNull();
    expect(window.localStorage.getItem('test.tour')).toBeNull();
    // And it may auto-open again on the next mount.
    renderTour();
    expect(await screen.findByText('Step one')).toBeTruthy();
  });

  it('moves focus into the card and restores it on close', async () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();
    renderTour();
    const dialog = await screen.findByRole('dialog');
    await tick();
    expect(document.activeElement).toBe(dialog);
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    await tick();
    expect(document.activeElement).toBe(trigger);
    trigger.remove();
  });
});
