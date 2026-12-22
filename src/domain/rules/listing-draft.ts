// Domain rule: what a listing draft must contain before it can be saved.
// One validator shared by the form's live check and the server action so
// the browser and the server can never disagree about a missing field.
// Pure functions only.
import type { EquipmentType } from '../types/equipment-type';
import type { BlockedDates } from '../types/listing';

/** A listing holds at most six photos; the seventh is refused. */
export const LISTING_PHOTO_LIMIT = 6;

/** Everything the form collects, already converted to domain units. */
export interface ListingDraftInput {
  typeId: string | null;
  title: string;
  description: string;
  city: string;
  specs: Record<string, string>;
  /** Rental prices in piasters; zero means "not set". */
  pricePerDayMinor: number;
  pricePerHourMinor: number;
  photoCount: number;
  blockedDates: BlockedDates[];
}

/** Stable field keys the UI maps to catalog messages; spec fields use
 *  `spec.<key>` so each missing spec names itself. */
export type DraftFieldKey =
  | 'type'
  | 'title'
  | 'city'
  | 'photo'
  | 'price'
  | `spec.${string}`;

export interface DraftIssue {
  field: DraftFieldKey;
  /** The spec field's own label when field is `spec.<key>`. */
  specLabel?: string;
}

function isFilled(value: string | null | undefined): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * List every reason the draft cannot be submitted, in field order.
 * `type` is the chosen EquipmentType so its required specFields are
 * checked too; pass null while no type is picked.
 */
export function validateListingDraft(
  input: ListingDraftInput,
  type: EquipmentType | null,
): DraftIssue[] {
  const issues: DraftIssue[] = [];
  if (!input.typeId) issues.push({ field: 'type' });
  if (!isFilled(input.title)) issues.push({ field: 'title' });
  if (!isFilled(input.city)) issues.push({ field: 'city' });
  if (input.photoCount < 1) issues.push({ field: 'photo' });
  if (input.pricePerDayMinor <= 0 && input.pricePerHourMinor <= 0) {
    issues.push({ field: 'price' });
  }
  if (type) {
    for (const spec of type.specFields) {
      if (spec.required && !isFilled(input.specs[spec.key])) {
        issues.push({ field: `spec.${spec.key}`, specLabel: spec.label });
      }
    }
  }
  return issues;
}

/** Whether one more photo slot is available; the seventh is refused. */
export function canAddPhoto(currentCount: number): boolean {
  return currentCount < LISTING_PHOTO_LIMIT;
}
