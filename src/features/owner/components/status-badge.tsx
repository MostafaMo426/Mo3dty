// StatusBadge: one badge whose tone and label come from message keys for
// each record kind (listing, booking, payout, contract). Screens pass the
// already-translated labels so this component stays free of i18n.
import { Badge } from '@/components/badge';
import type { BadgeTone } from '@/components/badge';

export type StatusKind = 'listing' | 'booking' | 'payout' | 'contract';

const TONES: Record<StatusKind, Record<string, BadgeTone>> = {
  listing: {
    draft: 'neutral',
    pending_approval: 'warning',
    approved: 'success',
    rejected: 'danger',
    suspended: 'warning',
    hidden: 'neutral',
  },
  booking: {
    pending_payment: 'warning',
    confirmed: 'info',
    in_progress: 'info',
    completed: 'success',
    cancelled: 'danger',
    expired: 'neutral',
  },
  payout: {
    scheduled: 'neutral',
    sent: 'info',
    paid: 'success',
    failed: 'danger',
    cancelled: 'neutral',
  },
  contract: {
    draft: 'warning',
    signed: 'success',
    void: 'neutral',
  },
};

const FALLBACK_TONE: BadgeTone = 'neutral';

export function StatusBadge({
  kind,
  status,
  label,
}: {
  kind: StatusKind;
  status: string;
  label: string;
}) {
  const tone = TONES[kind][status] ?? FALLBACK_TONE;
  return <Badge tone={tone}>{label}</Badge>;
}
