// @vitest-environment happy-dom
// FirstVisitIntro: opens once for a visitor who has never seen it,
// dismissing the primary button writes the seen flag so it never
// returns, and Escape closes without marking it seen.
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { FirstVisitIntro } from './first-visit-intro';

const tick = () => new Promise((r) => setTimeout(r, 60));

function renderIntro() {
  return render(
    <FirstVisitIntro
      wordmark="latin"
      subtitle="Rent out your equipment or rent equipment"
      cta="Browse equipment"
    />,
  );
}

describe('FirstVisitIntro', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('opens on first visit and shows the excavator once the theme resolves', async () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    renderIntro();
    expect(await screen.findByText('Browse equipment')).toBeTruthy();
    await tick();
    expect(document.querySelector('svg[aria-label="Excavator"]')).toBeTruthy();
  });

  it('stays closed once the seen flag is set', async () => {
    window.localStorage.setItem('mo3dty.intro.seen', '1');
    renderIntro();
    await tick();
    expect(screen.queryByText('Browse equipment')).toBeNull();
  });

  it('the primary button writes the seen flag and closes', async () => {
    renderIntro();
    fireEvent.click(await screen.findByText('Browse equipment'));
    expect(window.localStorage.getItem('mo3dty.intro.seen')).toBe('1');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Escape closes without marking the intro seen', async () => {
    renderIntro();
    await screen.findByText('Browse equipment');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(window.localStorage.getItem('mo3dty.intro.seen')).toBeNull();
  });

  it('stays closed when a ?tour= replay link is present — the tour wins', async () => {
    window.history.pushState(null, '', '/?tour=first');
    renderIntro();
    await tick();
    expect(screen.queryByText('Browse equipment')).toBeNull();
    window.history.pushState(null, '', '/');
  });

  it('follows data-theme changes so the digger repaints without reload', async () => {
    document.documentElement.setAttribute('data-theme', 'light');
    renderIntro();
    await screen.findByText('Browse equipment');
    await tick();
    const svg = document.querySelector('svg[aria-label="Excavator"]');
    expect(svg?.getAttribute('style')).toContain('--exc-machine: #FFFFFF');
    document.documentElement.setAttribute('data-theme', 'dark');
    await tick();
    expect(svg?.getAttribute('style')).toContain('--exc-machine: #2E343C');
  });
});
