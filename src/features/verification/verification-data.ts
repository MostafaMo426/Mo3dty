// Verification data queries: the feature's read API over src/data.
// Routes call these, never data/ directly — app → features → data is the
// only path. Every function returns the real current state (null/empty
// until the backend phase).
import type { RenterVerification } from '@/domain/types/verification';
import {
  getRenterVerification,
  chooseRenterKind,
  submitRenterDocuments,
  type DocumentDraft,
} from '@/data/verification';

export {
  chooseRenterKind,
  submitRenterDocuments,
  type DocumentDraft,
};

export interface DocumentStepData {
  /** The renter's verification file; null until accounts exist. */
  renter: RenterVerification | null;
}

/** What the document step renders: the account kind and every document. */
export async function getDocumentStepData(): Promise<DocumentStepData> {
  return { renter: await getRenterVerification() };
}
