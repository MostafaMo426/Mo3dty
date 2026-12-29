// The one error shape every API failure returns: { error: { code,
// message, field? } }. `code` is the stable machine value, `message` is
// a key under apiErrors.* in the message catalogs so the UI can
// translate it, and `field` names the offending input on validation
// errors only. apiErrorResponse is the single exit point route
// handlers use — an ApiError keeps its own status, EnvError means the
// deployment is misconfigured (503), and anything unexpected becomes
// a 500 internal_error so a stack trace never reaches the client.
import { EnvError } from './env';

export type ApiErrorCode =
  | 'bad_request'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'validation_failed'
  | 'rate_limited'
  | 'service_unavailable'
  | 'internal_error';

/** One validation problem: the dotted input field and a stable machine
 *  reason (the schema library's issue code) the UI can translate. */
export interface ApiErrorIssue {
  field: string;
  reason: string;
}

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly field?: string;
  readonly issues?: ApiErrorIssue[];

  constructor(
    code: ApiErrorCode,
    status: number,
    messageKey: string,
    field?: string,
    issues?: ApiErrorIssue[],
  ) {
    super(messageKey);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.field = field;
    this.issues = issues;
  }
}

export function apiErrorResponse(error: unknown): Response {
  if (error instanceof ApiError) {
    return Response.json(
      {
        error: {
          code: error.code,
          message: error.message,
          field: error.field,
          issues: error.issues,
        },
      },
      { status: error.status },
    );
  }
  if (error instanceof EnvError) {
    return Response.json(
      { error: { code: 'service_unavailable', message: 'apiErrors.serviceUnavailable' } },
      { status: 503 },
    );
  }
  return Response.json(
    { error: { code: 'internal_error', message: 'apiErrors.internalError' } },
    { status: 500 },
  );
}
