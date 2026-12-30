// listing-draft: the one validator the form and the server action share.
// These tests pin the acceptance rule: no type, no photo, no price or no
// city means no submit, and the issue names the missing field.
import { describe, expect, it } from 'vitest';
import type { EquipmentType } from '../types/equipment-type';
import {
  canAddPhoto,
  LISTING_PHOTO_LIMIT,
  validateListingDraft,
  type ListingDraftInput,
} from './listing-draft';

const TYPE: EquipmentType = {
  id: 'type-1',
  slug: 'excavator',
  nameAr: 'حفار',
  nameEn: 'Excavator',
  descriptionAr: '',
  descriptionEn: '',
  photoUrl: null,
  proposedBy: 'admin',
  status: 'approved',
  rejectionReason: null,
  specFields: [
    { key: 'depth', label: 'Dig depth', unit: 'm', required: true },
    { key: 'note', label: 'Note', unit: null, required: false },
  ],
  lowDemandFlaggedAt: null,
  createdAt: new Date('2025-01-01'),
};

function draft(overrides: Partial<ListingDraftInput> = {}): ListingDraftInput {
  return {
    typeId: 'type-1',
    title: 'CAT 320',
    description: '',
    city: 'Cairo',
    specs: { depth: '6.7' },
    pricePerDayMinor: 50_000,
    photoCount: 2,
    blockedDates: [],
    ...overrides,
  };
}

describe('validateListingDraft', () => {
  it('accepts a complete draft', () => {
    expect(validateListingDraft(draft(), TYPE)).toEqual([]);
  });

  it('names every missing required field on an empty draft', () => {
    const issues = validateListingDraft(
      draft({
        typeId: null,
        title: ' ',
        city: '',
        specs: {},
        pricePerDayMinor: 0,
        photoCount: 0,
      }),
      null,
    );
    expect(issues.map((issue) => issue.field)).toEqual([
      'type',
      'title',
      'city',
      'photo',
      'price',
    ]);
  });

  it('refuses a draft with no day price', () => {
    const issues = validateListingDraft(draft({ pricePerDayMinor: 0 }), TYPE);
    expect(issues).toEqual([{ field: 'price' }]);
  });

  it('requires the type spec fields marked required', () => {
    const issues = validateListingDraft(draft({ specs: {} }), TYPE);
    expect(issues).toEqual([
      { field: 'spec.depth', specLabel: 'Dig depth' },
    ]);
  });

  it('does not require optional spec fields', () => {
    const issues = validateListingDraft(draft({ specs: { depth: '6' } }), TYPE);
    expect(issues).toEqual([]);
  });

  it('skips spec checks until a type is chosen', () => {
    const issues = validateListingDraft(draft({ typeId: null, specs: {} }), null);
    expect(issues.map((issue) => issue.field)).toContain('type');
    expect(issues.some((issue) => issue.field.startsWith('spec.'))).toBe(false);
  });

  it('rejects fields over their length cap', () => {
    const issues = validateListingDraft(
      draft({
        title: 'x'.repeat(161),
        description: 'x'.repeat(5001),
        city: 'x'.repeat(121),
        specs: { depth: 'x'.repeat(121) },
      }),
      TYPE,
    );
    expect(issues).toEqual([
      { field: 'title', code: 'tooLong' },
      { field: 'description', code: 'tooLong' },
      { field: 'city', code: 'tooLong' },
      { field: 'spec.depth', specLabel: 'Dig depth', code: 'tooLong' },
    ]);
  });
});

describe('canAddPhoto', () => {
  it('allows five photos and refuses the seventh slot', () => {
    expect(LISTING_PHOTO_LIMIT).toBe(6);
    expect(canAddPhoto(5)).toBe(true);
    expect(canAddPhoto(6)).toBe(false);
    expect(canAddPhoto(7)).toBe(false);
  });
});
