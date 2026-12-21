// ThemeSync: keeps <html data-theme> correct across client-side
// navigations. React owns the <html> element and strips attributes it did
// not render, so the boot script's pre-paint attribute disappears on the
// first client nav (e.g. switching locale). This component re-applies the
// resolved theme from the cookie in a layout effect — after the DOM
// commit, before paint — on every route change, and keeps following the
// OS preference while the choice is 'system'. Renders nothing.
'use client';

import { useEffect, useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import type { ThemePreference } from '@/lib/theme';
import {
  applyThemeChoice,
  readStoredThemeChoice,
  subscribeSystemTheme,
} from '@/lib/theme-dom';

// useLayoutEffect warns during SSR; the component renders null there, so
// the effect only ever matters on the client.
const useIsoLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function ThemeSync() {
  const pathname = usePathname();

  useIsoLayoutEffect(() => {
    const choice: ThemePreference = readStoredThemeChoice();
    applyThemeChoice(choice);
    if (choice !== 'system') return;
    return subscribeSystemTheme(() => applyThemeChoice('system'));
  }, [pathname]);

  return null;
}
