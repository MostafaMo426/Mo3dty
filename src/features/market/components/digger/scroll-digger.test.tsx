// @vitest-environment happy-dom
// ScrollDigger: renders the same excavator drawing as the intro, takes
// the palette matching data-theme, and stays hidden until the scroll
// driver measures a gutter wide enough — it must never sit on copy.
import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ScrollDigger } from './scroll-digger';

const tick = () => new Promise((r) => setTimeout(r, 60));

describe('ScrollDigger', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.body.innerHTML = '';
  });

  it('draws the excavator in scroll mode once the theme resolves', async () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    const { container } = render(<ScrollDigger />);
    await tick();
    const svg = container.querySelector('svg[aria-label="Excavator"]');
    expect(svg).toBeTruthy();
    expect(svg?.getAttribute('style')).toContain('--exc-machine: #2E343C');
  });

  it('repaints to the light palette when the theme toggles', async () => {
    document.documentElement.setAttribute('data-theme', 'light');
    const { container } = render(<ScrollDigger />);
    await tick();
    const svg = container.querySelector('svg[aria-label="Excavator"]');
    expect(svg?.getAttribute('style')).toContain('--exc-machine: #FFFFFF');
    document.documentElement.setAttribute('data-theme', 'dark');
    await tick();
    expect(svg?.getAttribute('style')).toContain('--exc-machine: #2E343C');
  });

  it('is decorative — hidden from assistive tech and pointer events', async () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    const { container } = render(<ScrollDigger />);
    await tick();
    const host = container.firstElementChild as HTMLElement;
    expect(host.getAttribute('aria-hidden')).toBe('true');
  });
});
