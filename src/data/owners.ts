// Data access for owners. This is the only file allowed to talk to the
// database; until the Prisma schema lands in the backend phase there are
// no approved owners, so every read returns the real current state: an
// empty list. The landing owner strip renders its honest empty line off
// this — no names or logos are invented.
import type { ApprovedOwner } from '@/domain/types/user';

/** Owners approved to list, for the landing owner strip. */
export async function listApprovedOwners(): Promise<ApprovedOwner[]> {
  return [];
}
