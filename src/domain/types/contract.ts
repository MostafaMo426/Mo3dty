// Domain type: the per-booking contract the client signs before confirmation.
// Pure types only — this file imports nothing from React, Next.js, Prisma or the network.

import type { Money } from './booking';

/** How the signature was captured; phase one is drawn or typed on screen. */
export type SignatureKind = 'drawn' | 'typed';

/** Lifecycle of a contract; unsigned contracts block booking confirmation. */
export type ContractStatus = 'draft' | 'signed' | 'void';

/** One party on the contract: the renter and the equipment owner. */
export interface ContractParty {
  userId: string;
  /** Legal name exactly as it appears on the verified documents. */
  legalName: string;
  /** Document numbers copied from the verified documents at signing time. */
  documentNumbers: string[];
}

export interface Contract {
  id: string;
  bookingId: string;
  /** Versioned template id so old contracts stay readable after template edits. */
  templateId: string;
  templateVersion: number;
  renter: ContractParty;
  owner: ContractParty;
  /** Rental window and total copied from the booking for a self-contained record. */
  startDate: string;
  endDate: string;
  total: Money;
  /** Hash of the exact text the client saw and signed. */
  contentHash: string;
  status: ContractStatus;
  signatureKind: SignatureKind | null;
  /** Stored signature image or typed name, rendered on the signed copy. */
  signatureData: string | null;
  signedAt: Date | null;
  createdAt: Date;
}
