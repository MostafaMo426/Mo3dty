// Domain types: the read models the admin screens work with — one row per
// record kind plus the audit log entry, demand stats and site settings.
// These are views over stored records, not new business rules; every
// figure still comes from the server side that owns it.
// Pure types only — this file imports nothing from React, Next.js, Prisma or the network.

import type { Booking } from './booking';
import type { CancellationTerms, Money } from './booking';
import type { Contract } from './contract';
import type { EquipmentType } from './equipment-type';
import type { Listing } from './listing';
import type { User } from './user';

/** A user row on the admin users table: the account plus activity counts. */
export interface AdminUserRow {
  user: User;
  /** Listings this user owns; zero for clients and admins. */
  listings: number;
  /** Bookings this user made or received. */
  bookings: number;
}

/** A listing row: the listing plus its owner's display name. */
export interface AdminListingRow {
  listing: Listing;
  ownerName: string;
}

/** A booking row: the booking plus the names a human needs to read it. */
export interface AdminBookingRow {
  booking: Booking;
  listingTitle: string;
  clientName: string;
  ownerName: string;
}

/** Which money movement a money row records. */
export type AdminMoneyKind = 'payment' | 'payout' | 'refund';

/** One money movement: a client payment, an owner payout or a refund. */
export interface AdminMoneyRow {
  id: string;
  kind: AdminMoneyKind;
  bookingId: string;
  /** Who the money moved for/to, as a display name. */
  party: string;
  amount: Money;
  /** The record's own status string (payment/payout/refund status). */
  status: string;
  at: Date;
}

/** The money section: headline totals plus the movement rows. */
export interface AdminMoneySummary {
  /** Total collected from clients. */
  collected: Money;
  /** Total paid out to owners. */
  paidOut: Money;
  /** Total refunded to clients. */
  refunded: Money;
  rows: AdminMoneyRow[];
}

/** A contract row: the signed record plus the listing it belongs to. */
export interface AdminContractRow {
  contract: Contract;
  listingTitle: string;
}

/** Who caused an audit entry; the role is shown next to the name. */
export interface AuditActor {
  id: string;
  name: string;
  role: User['role'];
}

/**
 * One append-only audit entry. `before` and `after` carry the record
 * state around the change; the log has no edit or delete path anywhere.
 */
export interface AuditEntry {
  id: string;
  actor: AuditActor;
  /** What happened, e.g. 'booking.status_changed'. */
  action: string;
  entityType: string;
  entityId: string;
  at: Date;
  before: unknown;
  after: unknown;
}

/** Demand analysis for one equipment type: supply vs realised bookings. */
export interface DemandRow {
  type: EquipmentType;
  approvedListings: number;
  bookings: number;
  /** Revenue realised on that type's bookings, server-computed. */
  revenue: Money;
}

/** The site settings the admin can read; null until they are configured. */
export interface AdminSettings {
  commissionPercent: number;
  cancellationTerms: CancellationTerms | null;
  updatedAt: Date | null;
}
