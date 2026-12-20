// Three-state theme switch: light, dark, follow the system.
// The choice lives in the theme cookie (account persistence lands with the
// auth phase). useSyncExternalStore reads it without hydration mismatch:
// the server snapshot is 'system', the client snapshot is the real cookie.
'use client';

import { useEffect, useSyncExternalStore } from 'react';
import type { ThemePreference } from '@/lib/theme';
import {
  applyThemeChoice,
  persistThemeChoice,
  readStoredThemeChoice,
  subscribeSystemTheme,
} from '@/lib/theme-dom';

export interface ThemeSwitchLabels {
  group: string;
  light: string;
  dark: string;
  system: string;
}

const CHOICES: ThemePreference[] = ['light', 'dark', 'system'];
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): ThemePreference {
  return readStoredThemeChoice();
}

function getServerSnapshot(): ThemePreference {
  return 'system';
}

function notify(): void {
  for (const listener of listeners) listener();
}

export function ThemeSwitch({ labels }: { labels: ThemeSwitchLabels }) {
  const choice = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (choice !== 'system') return;
    return subscribeSystemTheme(() => applyThemeChoice('system'));
  }, [choice]);

  function select(next: ThemePreference) {
    persistThemeChoice(next);
    applyThemeChoice(next);
    notify();
  }

  const labelFor: Record<ThemePreference, string> = {
    light: labels.light,
    dark: labels.dark,
    system: labels.system,
  };

  return (
    <div className="theme-switch" role="group" aria-label={labels.group}>
      {CHOICES.map((value) => (
        <button
          key={value}
          type="button"
          className="theme-switch__option"
          aria-pressed={choice === value}
          data-active={choice === value}
          onClick={() => select(value)}
        >
          {labelFor[value]}
        </button>
      ))}
    </div>
  );
}
