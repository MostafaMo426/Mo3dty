// Structured request logging: exactly one JSON line per API request on
// stdout, carrying the request id, method, route, locale, role,
// outcome, status and duration — everything needed to follow one
// request end to end. Personal data never appears: no user id, email,
// name, IP, user agent or query string; the route is the pathname
// only. Railway and every log drain ingest stdout JSON natively.
import type { RequestContext } from './request-context';

export type ApiOutcome = 'ok' | 'client_error' | 'server_error';

export interface ApiLogEntry {
  requestId: string;
  method: string;
  route: string;
  locale: string;
  /** 'anonymous' or the account role — never the user id. */
  role: string;
  outcome: ApiOutcome;
  status: number;
  durationMs: number;
}

export function outcomeForStatus(status: number): ApiOutcome {
  if (status < 400) return 'ok';
  if (status < 500) return 'client_error';
  return 'server_error';
}

/** Emit the single log line for a finished request. */
export function logApiRequest(entry: ApiLogEntry): void {
  console.log(
    JSON.stringify({
      event: 'api.request',
      ts: new Date().toISOString(),
      ...entry,
      durationMs: Math.round(entry.durationMs * 100) / 100,
    }),
  );
}

/** Build the entry from the context and the finished response. */
export function apiLogEntry(
  context: RequestContext,
  method: string,
  status: number,
  durationMs: number,
): ApiLogEntry {
  return {
    requestId: context.requestId,
    method,
    route: context.path,
    locale: context.locale,
    role: context.role ?? 'anonymous',
    outcome: outcomeForStatus(status),
    status,
    durationMs,
  };
}
