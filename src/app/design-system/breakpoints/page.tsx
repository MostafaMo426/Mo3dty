// /design-system/breakpoints: the same component set rendered inside
// scaled iframes at 320, 768, 1280 and 3840, side by side, in both
// directions. Each frame loads the real /design-system/sample route so
// the header, nav collapse and table card mode all show for real.
import type { Metadata } from 'next';
import { translate } from '@/lib/i18n';
import { BreakpointFrames } from './breakpoint-frames';

export const metadata: Metadata = {
  title: translate('ar', 'ds.breakpoints'),
};

export default function BreakpointsPage() {
  return <BreakpointFrames />;
}
