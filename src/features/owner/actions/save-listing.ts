// Server action behind the listing form's two buttons. It re-runs the
// same domain validation the form ran in the browser — the client check
// is a convenience, this is the wall — then hands the draft to the data
// layer, which today reports 'unavailable' until Prisma lands.
'use server';

import { listApprovedEquipmentTypes } from '@/data/listings';
import { saveListingDraft } from '@/data/owner';
import type { SaveListingResult } from '@/data/owner';
import {
  validateListingDraft,
  type DraftIssue,
  type ListingDraftInput,
} from '@/domain/rules/listing-draft';

export type SubmitListingResult =
  | { ok: true; result: SaveListingResult }
  | { ok: false; issues: DraftIssue[] };

export async function submitListingDraft(
  input: ListingDraftInput,
  intent: 'draft' | 'submit',
): Promise<SubmitListingResult> {
  const types = await listApprovedEquipmentTypes();
  const type = input.typeId
    ? (types.find((candidate) => candidate.id === input.typeId) ?? null)
    : null;

  const issues = validateListingDraft(input, type);
  if (input.typeId && !type) issues.unshift({ field: 'type' });
  if (issues.length > 0) return { ok: false, issues };

  return { ok: true, result: await saveListingDraft(input, intent) };
}
