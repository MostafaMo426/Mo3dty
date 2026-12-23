// Data access for identity verification: the renter's document set, the
// owner's vehicle and driver registries, and the admin review queue.
// Like every other seam, the marketplace has no records until the backend
// phase — every read returns the real current state (null/empty), and
// every write answers 'unavailable' rather than pretending to succeed.
import type { RenterKind } from '@/domain/types/user';
import type {
  RegisteredDriver,
  RegisteredVehicle,
  RenterVerification,
  VerificationDocKind,
  VerificationQueueItem,
} from '@/domain/types/verification';

/** The signed-in renter's verification file; null until accounts exist. */
export async function getRenterVerification(): Promise<RenterVerification | null> {
  return null;
}

/** One document row as the document step submits it (metadata only —
 *  file bytes go to storage with the backend phase). */
export interface DocumentDraft {
  kind: VerificationDocKind;
  number: string;
  fileName: string;
  expiryDate: string | null;
}

/** The renter account-type choice made at signup. */
export async function chooseRenterKind(kind: RenterKind): Promise<'unavailable'> {
  void kind;
  return 'unavailable';
}

/** Submit the renter's document rows for review. */
export async function submitRenterDocuments(
  documents: DocumentDraft[],
): Promise<'unavailable'> {
  void documents;
  return 'unavailable';
}

/** The owner's registered vehicles, one row per vehicle. */
export async function listOwnerVehicles(): Promise<RegisteredVehicle[]> {
  return [];
}

/** The owner's registered drivers, one row per driver. */
export async function listOwnerDrivers(): Promise<RegisteredDriver[]> {
  return [];
}

/** Documents waiting for an admin decision, newest first. */
export async function listVerificationQueue(): Promise<VerificationQueueItem[]> {
  return [];
}

/** An admin's verify/reject decision on one queued document. */
export async function reviewVerificationDocument(
  documentId: string,
  decision: 'verify' | 'reject',
  reason: string | null,
): Promise<'unavailable'> {
  void documentId;
  void decision;
  void reason;
  return 'unavailable';
}
