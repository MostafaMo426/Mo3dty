// Server action behind the admin review queue: the verify/reject
// decision goes through the one data seam that will call the API. Today
// it answers 'unavailable' — an honest notice, never a fake decision.
'use server';

import { reviewVerificationDocument } from '@/data/verification';

export async function reviewQueuedDocument(
  documentId: string,
  decision: 'verify' | 'reject',
  reason: string | null,
): Promise<'unavailable'> {
  return reviewVerificationDocument(documentId, decision, reason);
}
