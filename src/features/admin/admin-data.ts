// Admin data queries: the feature's read API over src/data. Routes call
// these, never data/ directly — app → features → data is the only path.
// Every function returns the real current state (empty until the Prisma
// schema lands in the backend phase).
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
import type { VerificationQueueItem } from '@/domain/types/verification';
import { egp } from '@/domain/rules/money';
import { listVerificationQueue } from '@/data/verification';
import {
  countOnlineNow,
  getAdminMoney,
  getAdminSettings,
  getDemandAnalysis,
  listAdminBookings,
  listAdminContracts,
  listAdminListings,
  listAdminUsers,
  listAuditEntries,
} from '@/data/admin';

export type AdminSection =
  | 'users'
  | 'listings'
  | 'bookings'
  | 'money'
  | 'contracts'
  | 'audit'
  | 'demand'
  | 'settings'
  | 'verification';

export const ADMIN_SECTIONS: AdminSection[] = [
  'users',
  'listings',
  'bookings',
  'money',
  'contracts',
  'audit',
  'demand',
  'settings',
  'verification',
];

/** Headline counts for the admin overview cards. */
export interface AdminOverview {
  /** Visitors online right now; zero until presence tracking exists. */
  onlineNow: number;
  users: number;
  listings: number;
  bookings: number;
  contracts: number;
  auditEntries: number;
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const [onlineNow, users, listings, bookings, contracts, audit] =
    await Promise.all([
      countOnlineNow(),
      listAdminUsers(),
      listAdminListings(),
      listAdminBookings(),
      listAdminContracts(),
      listAuditEntries(),
    ]);
  return {
    onlineNow,
    users: users.length,
    listings: listings.length,
    bookings: bookings.length,
    contracts: contracts.length,
    auditEntries: audit.length,
  };
}

export interface AdminSectionData {
  users: AdminUserRow[];
  listings: AdminListingRow[];
  bookings: AdminBookingRow[];
  money: AdminMoneySummary;
  contracts: AdminContractRow[];
  audit: AuditEntry[];
  demand: DemandRow[];
  settings: AdminSettings | null;
  verification: VerificationQueueItem[];
}

/** Load exactly the rows one section renders; other sections stay unread. */
export async function loadAdminSection(
  section: AdminSection,
): Promise<AdminSectionData> {
  const empty: AdminSectionData = {
    users: [],
    listings: [],
    bookings: [],
    money: { collected: egp(0), paidOut: egp(0), refunded: egp(0), rows: [] },
    contracts: [],
    audit: [],
    demand: [],
    settings: null,
    verification: [],
  };
  switch (section) {
    case 'users':
      return { ...empty, users: await listAdminUsers() };
    case 'listings':
      return { ...empty, listings: await listAdminListings() };
    case 'bookings':
      return { ...empty, bookings: await listAdminBookings() };
    case 'money':
      return { ...empty, money: await getAdminMoney() };
    case 'contracts':
      return { ...empty, contracts: await listAdminContracts() };
    case 'audit':
      return { ...empty, audit: await listAuditEntries() };
    case 'demand':
      return { ...empty, demand: await getDemandAnalysis() };
    case 'settings':
      return { ...empty, settings: await getAdminSettings() };
    case 'verification':
      return { ...empty, verification: await listVerificationQueue() };
  }
}
