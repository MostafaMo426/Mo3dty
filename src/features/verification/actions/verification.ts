// Server actions behind the verification screens. Writes go through the
// one data seam that will call the API — today it answers 'unavailable',
// so the screens show the honest not-connected message.
'use server';

import type { RenterKind } from '@/domain/types/user';
import {
  chooseRenterKind,
  submitRenterDocuments,
  type DocumentDraft,
} from '../verification-data';

export async function chooseRenterAccountKind(
  kind: RenterKind,
): Promise<'unavailable'> {
  return chooseRenterKind(kind);
}

export async function submitVerificationDocuments(
  documents: DocumentDraft[],
): Promise<'unavailable'> {
  return submitRenterDocuments(documents);
}
