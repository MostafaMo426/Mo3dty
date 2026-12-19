// Domain type: an equipment type in the site-owned catalog.
// Pure types only — this file imports nothing from React, Next.js, Prisma or the network.

/** Lifecycle of a catalog type; types are never deleted, only hidden. */
export type EquipmentTypeStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'hidden';

/** A named field in a type's spec sheet, e.g. "load capacity" for a crane. */
export interface EquipmentSpecField {
  key: string;
  label: string;
  /** Unit hint shown next to the value, e.g. "ton", "meter". */
  unit: string | null;
  required: boolean;
}

export interface EquipmentType {
  id: string;
  /** Machine-readable slug used in URLs, e.g. "excavator". */
  slug: string;
  /** Display name in the catalog's own language pair. */
  nameAr: string;
  nameEn: string;
  /** Short description shown on category tiles. */
  descriptionAr: string;
  descriptionEn: string;
  /** Cover photo for the category tile. */
  photoUrl: string | null;
  /** Who proposed the type: an admin directly, or an owner awaiting approval. */
  proposedBy: string;
  status: EquipmentTypeStatus;
  /** Admin note shown when a proposal is rejected. */
  rejectionReason: string | null;
  /** Spec fields every listing of this type must fill. */
  specFields: EquipmentSpecField[];
  /** Set by the monthly demand analysis when a type has low demand. */
  lowDemandFlaggedAt: Date | null;
  createdAt: Date;
}

/** Result of the monthly demand analysis for one type. */
export interface EquipmentTypeDemand {
  typeId: string;
  /** Bookings in the analysis window. */
  bookingCount: number;
  /** True when demand falls under the configured threshold. */
  isLowDemand: boolean;
  analyzedAt: Date;
}
