// Domain type: one concrete machine an owner lists for rent.
// Pure types only — this file imports nothing from React, Next.js, Prisma or the network.

import type { EquipmentType } from './equipment-type';
import type { VerificationState } from './user';

/** Lifecycle of a listing; a listing must be approved before it can be booked. */
export type ListingStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'hidden';

/** Billing unit a client picks at booking time. */
export type PriceUnit = 'day' | 'hour';

export interface ListingPrice {
  /** Price per day in piasters (smallest EGP unit); the server is the only calculator. */
  perDayMinor: number;
  /** Price per hour in piasters. */
  perHourMinor: number;
}

/** A single photo slot on a listing; a listing holds at most six. */
export interface ListingPhoto {
  id: string;
  url: string;
  /** Ordering for the gallery; lower shows first. */
  position: number;
}

/** One vehicle's documents: licence and plate number, each with an expiry. */
export interface VehicleDocuments {
  licenceNumber: string;
  licenceExpiry: Date;
  plateNumber: string;
  state: VerificationState;
}

/** A date range during which the machine is unavailable. */
export interface BlockedDates {
  startDate: string;
  endDate: string;
  reason: string | null;
}

/** The owner as shown on a listing card and detail page. */
export interface ListingOwner {
  id: string;
  name: string;
  /** True once the owner's verification documents are approved. */
  isVerified: boolean;
  /** Account creation date; the card shows "member since". */
  memberSince: Date;
}

/** A listing plus the owner summary a detail screen needs. */
export interface ListingDetail extends Listing {
  owner: ListingOwner;
}

export interface Listing {
  id: string;
  ownerId: string;
  typeId: string;
  type: EquipmentType;
  /** Owner-entered name, e.g. "CAT 320 Excavator #4". */
  title: string;
  description: string;
  city: string;
  /** Governorate/city the machine is picked up from. */
  latitude: number | null;
  longitude: number | null;
  photos: ListingPhoto[];
  /** Values keyed by EquipmentType.specFields[].key. */
  specs: Record<string, string>;
  price: ListingPrice;
  blockedDates: BlockedDates[];
  vehicle: VehicleDocuments | null;
  status: ListingStatus;
  /** Admin note shown to the owner when a listing is rejected. */
  rejectionReason: string | null;
  createdAt: Date;
}
