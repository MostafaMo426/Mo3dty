// Verification rules: the five document display states, the required
// document set per account kind, and the one wall check that decides
// whether money may move.
import { describe, expect, it } from 'vitest';
import {
  assetDisplayState,
  documentDisplayState,
  requiredDocumentKinds,
  verificationBlock,
} from './verification';
import type { RenterVerification, VerificationDocument } from '../types/verification';

const TODAY = new Date('2025-06-15T12:00:00Z');

function doc(overrides: Partial<VerificationDocument> = {}): VerificationDocument {
  return {
    id: 'd1',
    kind: 'national_id',
    number: '123456789',
    fileName: 'id.pdf',
    expiryDate: null,
    state: 'verified',
    rejectionReason: null,
    uploadedAt: new Date('2025-01-01T00:00:00Z'),
    ...overrides,
  };
}

function renter(
  renterKind: 'individual' | 'company',
  documents: VerificationDocument[],
): RenterVerification {
  return { renterKind, documents };
}

describe('documentDisplayState', () => {
  it('shows the five states', () => {
    expect(documentDisplayState(doc({ state: 'pending' }), TODAY)).toBe('waiting');
    expect(documentDisplayState(doc({ state: 'verified' }), TODAY)).toBe('verified');
    expect(documentDisplayState(doc({ state: 'rejected' }), TODAY)).toBe('rejected');
    expect(
      documentDisplayState(doc({ expiryDate: '2025-06-20' }), TODAY),
    ).toBe('expiring');
    expect(
      documentDisplayState(doc({ expiryDate: '2025-06-01' }), TODAY),
    ).toBe('expired');
  });

  it('prefers rejected over expired so the reason is visible', () => {
    expect(
      documentDisplayState(
        doc({ state: 'rejected', expiryDate: '2025-01-01' }),
        TODAY,
      ),
    ).toBe('rejected');
  });

  it('treats a document expiring today as expiring, not expired', () => {
    expect(
      documentDisplayState(doc({ expiryDate: '2025-06-15' }), TODAY),
    ).toBe('expiring');
  });
});

describe('requiredDocumentKinds', () => {
  it('asks an individual for one ID card', () => {
    expect(requiredDocumentKinds('individual')).toEqual(['national_id']);
  });

  it('asks a company for the register and the representative ID', () => {
    expect(requiredDocumentKinds('company')).toEqual([
      'commercial_register',
      'representative_id',
    ]);
  });
});

describe('verificationBlock', () => {
  it('blocks with nothing on file — the baseline document is missing', () => {
    expect(verificationBlock(null, TODAY)).toEqual({
      kind: 'national_id',
      reason: 'missing',
      detail: null,
    });
  });

  it('passes when every required document is verified', () => {
    const r = renter('individual', [doc()]);
    expect(verificationBlock(r, TODAY)).toBeNull();
  });

  it('blocks on the first missing required document', () => {
    const r = renter('company', [
      doc({ kind: 'commercial_register', state: 'verified' }),
    ]);
    expect(verificationBlock(r, TODAY)).toEqual({
      kind: 'representative_id',
      reason: 'missing',
      detail: null,
    });
  });

  it('blocks a rejected document and carries the reason', () => {
    const r = renter('individual', [
      doc({ state: 'rejected', rejectionReason: 'Photo is unreadable' }),
    ]);
    expect(verificationBlock(r, TODAY)).toEqual({
      kind: 'national_id',
      reason: 'rejected',
      detail: 'Photo is unreadable',
    });
  });

  it('blocks an expired document', () => {
    const r = renter('individual', [
      doc({ expiryDate: '2025-06-01' }),
    ]);
    expect(verificationBlock(r, TODAY)?.reason).toBe('expired');
  });

  it('blocks a document still waiting for review', () => {
    const r = renter('individual', [doc({ state: 'pending' })]);
    expect(verificationBlock(r, TODAY)?.reason).toBe('waiting');
  });

  it('does not block on expiring soon — that is a warning, not a wall', () => {
    const r = renter('individual', [doc({ expiryDate: '2025-06-20' })]);
    expect(verificationBlock(r, TODAY)).toBeNull();
  });
});

describe('assetDisplayState', () => {
  it('reuses the five document states for owner assets', () => {
    expect(assetDisplayState('verified', null, TODAY)).toBe('verified');
    expect(assetDisplayState('pending', '2025-06-01', TODAY)).toBe('expired');
    expect(assetDisplayState('unverified', null, TODAY)).toBe('waiting');
  });
});
