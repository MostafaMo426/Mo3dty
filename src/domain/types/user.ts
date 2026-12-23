// Domain type: the people who use the marketplace.
// Pure types only — this file imports nothing from React, Next.js, Prisma or the network.

/** The three account kinds the product distinguishes. */
export type UserRole = 'client' | 'owner' | 'admin';

/** A renter is either a person (individual) or a company; this decides which documents are required. */
export type RenterKind = 'individual' | 'company';

/** UI language an account keeps; Arabic is the default locale at the site root. */
export type Locale = 'ar' | 'en';

/** Theme preference; 'system' follows the visitor's OS setting. */
export type ThemePreference = 'light' | 'dark' | 'system';

/** Verification state of a person or an asset before money can move. */
export type VerificationState = 'unverified' | 'pending' | 'verified' | 'rejected';

/** An owner approved to list equipment, as the landing owner strip shows them. */
export interface ApprovedOwner {
  id: string;
  name: string;
  isVerified: boolean;
  memberSince: Date;
}

export interface User {
  id: string;
  /** Display name or company name shown on listings, bookings and reviews. */
  name: string;
  /** Login identifier; email or phone depending on the auth provider. */
  email: string;
  phone: string | null;
  role: UserRole;
  /** Only meaningful for clients; owners and admins do not rent. */
  renterKind: RenterKind | null;
  /** Representative's personal ID is required when renterKind is 'company'. */
  locale: Locale;
  theme: ThemePreference;
  /** True once every required document for this role is verified and unexpired. */
  isVerified: boolean;
  createdAt: Date;
}
