// Domain types: identity verification — the documents a renter must
// provide, the vehicles and drivers an owner registers, and the admin
// review queue. Pure types only — this file imports nothing from React,
// Next.js, Prisma or the network.
import type { RenterKind, VerificationState } from './user';

/** Every document kind the product can ask for. Which ones are required
 *  depends on the renter's account kind (see rules/verification). */
export type VerificationDocKind =
  | 'national_id'
  | 'commercial_register'
  | 'representative_id'
  | 'vehicle_licence'
  | 'driver_licence';

/** One uploaded document row: the file, the number on it, its expiry and
 *  its review state. */
export interface VerificationDocument {
  id: string;
  kind: VerificationDocKind;
  /** The number printed on the document. */
  number: string;
  /** Stored file name/reference; null until a file is attached. */
  fileName: string | null;
  /** ISO date (YYYY-MM-DD); null when the document does not expire. */
  expiryDate: string | null;
  state: VerificationState;
  /** The reviewer's reason, shown to the owner when rejected. */
  rejectionReason: string | null;
  uploadedAt: Date;
}

/** A renter's verification file: the account kind decides the required
 *  document set, and documents holds every row uploaded so far. */
export interface RenterVerification {
  renterKind: RenterKind;
  documents: VerificationDocument[];
}

/** Why a document stops money from moving. */
export type VerificationBlockReason =
  | 'missing'
  | 'waiting'
  | 'rejected'
  | 'expired';

/** The first document that blocks an action, as the verification wall
 *  names it. Null means every required document is verified and valid. */
export interface VerificationBlock {
  kind: VerificationDocKind;
  reason: VerificationBlockReason;
  /** The reviewer's rejection reason, when reason is 'rejected'. */
  detail: string | null;
}

/** One vehicle in the owner's registry; state is its verification state. */
export interface RegisteredVehicle {
  id: string;
  plateNumber: string;
  licenceNumber: string;
  /** ISO date (YYYY-MM-DD); null when not recorded. */
  licenceExpiry: string | null;
  state: VerificationState;
}

/** One driver in the owner's registry; state is their verification state. */
export interface RegisteredDriver {
  id: string;
  name: string;
  licenceNumber: string;
  /** ISO date (YYYY-MM-DD); null when not recorded. */
  licenceExpiry: string | null;
  state: VerificationState;
}

/** One row of the admin review queue: a submitted document with who it
 *  belongs to and which asset it covers. */
export interface VerificationQueueItem {
  document: VerificationDocument;
  /** The person or company the document belongs to. */
  ownerName: string;
  /** The asset it covers (plate number, driver name); null for personal docs. */
  assetLabel: string | null;
}
