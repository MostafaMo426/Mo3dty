// Data access for the admin area: users, listings, bookings, money,
// contracts, the append-only audit log, demand analysis and settings.
// Like every other seam, the marketplace has no records until the backend
// phase — every read returns the real current state (empty/null/zero).
// The audit log in particular only ever grows: there is deliberately no
// update or delete function here or anywhere else.
import type {
  AdminBookingRow,
  AdminContractRow,
  AdminListingRow,
  AdminMoneySummary,
  AdminSettings,
  AdminUserRow,
  AuditEntry,
  DemandRow,
} from '@/domain/types/admin';
import { egp } from '@/domain/rules/money';

/** Every user account, for the users table. */
export async function listAdminUsers(): Promise<AdminUserRow[]> {
  return [];
}

/** Every listing with its owner's name, for the listings table. */
export async function listAdminListings(): Promise<AdminListingRow[]> {
  return [];
}

/** Every booking with listing and party names, newest first. */
export async function listAdminBookings(): Promise<AdminBookingRow[]> {
  return [];
}

/** Collected, paid-out and refunded totals plus the movement rows. */
export async function getAdminMoney(): Promise<AdminMoneySummary> {
  return {
    collected: egp(0),
    paidOut: egp(0),
    refunded: egp(0),
    rows: [],
  };
}

/** Every contract record, for the contracts table. */
export async function listAdminContracts(): Promise<AdminContractRow[]> {
  return [];
}

/** Audit entries newest first; append-only by design — no write path. */
export async function listAuditEntries(): Promise<AuditEntry[]> {
  return [];
}

/** Per-type supply vs bookings vs revenue for the demand screen. */
export async function getDemandAnalysis(): Promise<DemandRow[]> {
  return [];
}

/** The site settings in force; null until they are configured. */
export async function getAdminSettings(): Promise<AdminSettings | null> {
  return null;
}

/** People online right now. Presence tracking does not exist yet, so the
 *  real current state is zero — never a placeholder figure. */
export async function countOnlineNow(): Promise<number> {
  return 0;
}
