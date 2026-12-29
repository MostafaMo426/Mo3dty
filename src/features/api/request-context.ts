// Request context: what every API route handler receives — the request
// id that ties the log line to the response header, the locale, the
// pathname (never the query string), and the session/role resolved
// from the session cookie through the data layer. Anonymous requests
// carry session: null — the true state until auth lands.
import type { Locale } from '@/lib/i18n';
import type { UserRole } from '@/domain/types/user';
import {
  readCookie,
  requestPath,
  resolveRequestId,
  resolveRequestLocale,
  SESSION_COOKIE,
} from '@/lib/request-context';
import { findSessionByToken, type SessionContext } from '@/data/sessions';

export interface RequestContext {
  /** Correlates the log line, the x-request-id response header and any
   *  upstream trace; inbound x-request-id is honoured when safe. */
  requestId: string;
  locale: Locale;
  /** Pathname only — query strings can carry user input. */
  path: string;
  session: SessionContext | null;
  /** Convenience mirror of session?.role for authorization checks. */
  role: UserRole | null;
}

/** Build the context for one request; the only async part is the
 *  session lookup, which runs solely when the cookie is present. */
export async function resolveRequestContext(
  request: Request,
): Promise<RequestContext> {
  const token = readCookie(request, SESSION_COOKIE);
  const session = token ? await findSessionByToken(token) : null;
  return {
    requestId: resolveRequestId(request),
    locale: resolveRequestLocale(request),
    path: requestPath(request),
    session,
    role: session?.role ?? null,
  };
}
