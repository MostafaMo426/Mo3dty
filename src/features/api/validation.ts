// The one validation seam for API inputs. Every route that reads a
// body parses it here with a zod schema — the single schema library —
// and a failure becomes the standard error shape: 400
// validation_failed carrying the first offending field plus an issues
// list of {field, reason} pairs, where reason is the zod issue code
// (a stable machine value the UI can translate). A body that is not
// JSON at all is bad_request. No stack trace or zod internals ever
// reach the client.
import { z } from 'zod';
import { ApiError, type ApiErrorIssue } from '@/lib/api-error';

/** Dotted field path for an issue; the root object reports 'body'. */
function fieldFor(path: PropertyKey[]): string {
  return path.map(String).join('.') || 'body';
}

/**
 * Read the request body as JSON and validate it against schema.
 * Returns the parsed, typed value on success; throws ApiError
 * (bad_request for non-JSON, validation_failed with field + issues
 * for schema failures) otherwise.
 */
export async function parseJsonBody<Output>(
  request: Request,
  schema: z.ZodType<Output>,
): Promise<Output> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new ApiError('bad_request', 400, 'apiErrors.badRequest');
  }
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  const issues: ApiErrorIssue[] = result.error.issues.map((issue) => ({
    field: fieldFor(issue.path),
    reason: issue.code,
  }));
  throw new ApiError(
    'validation_failed',
    400,
    'apiErrors.validationFailed',
    issues[0]?.field,
    issues,
  );
}
