// Verification rules: which documents an account kind must provide, the
// five display states every document can be in, and the one check that
// decides whether money may move. Pure functions — no framework, no I/O.
// The wall is a wall: any document missing, waiting, rejected or expired
// blocks; 'expiring soon' warns but does not block.
import type { RenterKind, VerificationState } from '../types/user';
import type {
  RenterVerification,
  VerificationBlock,
  VerificationDocKind,
  VerificationDocument,
} from '../types/verification';

/** Days before expiry at which a document shows the expiring-soon state. */
export const EXPIRING_SOON_DAYS = 30;

/** The five states every document is designed in, both languages/themes. */
export type DocumentDisplayState =
  | 'waiting'
  | 'verified'
  | 'rejected'
  | 'expiring'
  | 'expired';

const DAY_MS = 86_400_000;

/** The product's wall-clock day: every clock on the site reads
 *  Africa/Cairo (APP_TIME_ZONE), so expiry math must too — between
 *  00:00 and 02:00 Cairo the UTC date is still yesterday. */
function cairoIsoDay(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
  }).format(date);
}

/** Whole days from the Cairo today until the ISO expiry date;
 *  negative when past. */
function daysUntil(expiryDate: string, today: Date): number {
  const expiry = Date.parse(`${expiryDate}T00:00:00Z`);
  const now = Date.parse(`${cairoIsoDay(today)}T00:00:00Z`);
  return Math.round((expiry - now) / DAY_MS);
}

/**
 * The one display-state rule every document row, badge and wall shares.
 * Precedence: a rejection is shown first (it carries the reason), then
 * expiry, then the expiring-soon warning, then verified, else waiting.
 */
export function documentDisplayState(
  doc: Pick<VerificationDocument, 'state' | 'expiryDate'>,
  today: Date,
): DocumentDisplayState {
  if (doc.state === 'rejected') return 'rejected';
  if (doc.expiryDate !== null) {
    const days = daysUntil(doc.expiryDate, today);
    if (days < 0) return 'expired';
    if (days <= EXPIRING_SOON_DAYS) return 'expiring';
  }
  return doc.state === 'verified' ? 'verified' : 'waiting';
}

/** The document kinds a renter account kind must provide. */
export function requiredDocumentKinds(
  renterKind: RenterKind,
): VerificationDocKind[] {
  return renterKind === 'company'
    ? ['commercial_register', 'representative_id']
    : ['national_id'];
}

/**
 * The one verification check: the first required document that is not
 * verified and unexpired, or null when the renter may proceed. With no
 * verification on file at all (null — no account/session yet), the wall
 * blocks on the baseline document every renter must provide.
 */
export function verificationBlock(
  renter: RenterVerification | null,
  today: Date,
): VerificationBlock | null {
  if (renter === null) {
    return { kind: 'national_id', reason: 'missing', detail: null };
  }
  for (const kind of requiredDocumentKinds(renter.renterKind)) {
    const doc = renter.documents.find((d) => d.kind === kind);
    if (!doc) return { kind, reason: 'missing', detail: null };
    if (doc.state === 'rejected') {
      return { kind, reason: 'rejected', detail: doc.rejectionReason };
    }
    if (doc.expiryDate !== null && daysUntil(doc.expiryDate, today) < 0) {
      return { kind, reason: 'expired', detail: null };
    }
    if (doc.state !== 'verified') {
      return { kind, reason: 'waiting', detail: null };
    }
  }
  return null;
}

/** An asset's display state reuses the document rule: same five states. */
export function assetDisplayState(
  state: VerificationState,
  expiryDate: string | null,
  today: Date,
): DocumentDisplayState {
  return documentDisplayState({ state, expiryDate }, today);
}
