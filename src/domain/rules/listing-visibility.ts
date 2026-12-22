// Domain rule: which listings the public may see. One predicate shared by
// search, the detail screen and the proxy's existence check so the rule
// can never drift between them. Pure functions only.
import type { Listing } from '../types/listing';

/** Only approved listings are public; drafts, pending, rejected,
 *  suspended and hidden are private to their owner and admins. */
export function isListingPublic(
  listing: Pick<Listing, 'status'>,
): boolean {
  return listing.status === 'approved';
}
