// The route wrapper every API handler goes through. It owns the cross-
// cutting concerns so individual routes stay thin: opting out of
// prerendering under cacheComponents, building the request context,
// optional JSON-body validation through the one schema library,
// funneling every failure through apiErrorResponse, stamping the
// x-request-id response header, and emitting exactly one structured
// log line per request — success or failure — with method, route,
// outcome, status and duration.
import { connection } from 'next/server';
import * as Sentry from '@sentry/nextjs';
import type { z } from 'zod';
import { apiErrorResponse } from '@/lib/api-error';
import { parseJsonBody } from './validation';
import {
  REQUEST_ID_HEADER,
  requestPath,
  resolveRequestId,
} from '@/lib/request-context';
import { resolveRequestContext, type RequestContext } from './request-context';
import { apiLogEntry, logApiRequest } from './api-log';

type ApiHandler = (
  request: Request,
  context: RequestContext,
) => Promise<Response>;

type ValidatedHandler<S extends z.ZodTypeAny> = (
  request: Request,
  context: RequestContext,
  body: z.output<S>,
) => Promise<Response>;

function withRequestId(response: Response, requestId: string): Response {
  response.headers.set(REQUEST_ID_HEADER, requestId);
  return response;
}

async function run(
  request: Request,
  handler: ApiHandler,
): Promise<Response> {
  // cacheComponents: connection() opts the handler out of prerendering
  // so every request is answered live.
  await connection();
  const started = performance.now();
  // Pure and DB-free, so a failing context still gets an id to log.
  const requestId = resolveRequestId(request);
  let context: RequestContext | null = null;
  let response: Response;
  try {
    context = await resolveRequestContext(request);
    response = await handler(request, context);
  } catch (error) {
    response = apiErrorResponse(error);
    // Only server-side failures go to Sentry: a 4xx is the caller's
    // mistake, already answered in the standard shape, and would flood
    // the issue stream. 5xx means something on our side broke.
    if (response.status >= 500) {
      Sentry.captureException(error);
    }
  }
  logApiRequest(
    apiLogEntry(
      context,
      requestId,
      request.method,
      response.status,
      performance.now() - started,
      requestPath(request),
    ),
  );
  return withRequestId(response, requestId);
}

/** Wrap a handler that takes no validated body. */
export function apiRoute(handler: ApiHandler): (request: Request) => Promise<Response>;
/** Wrap a handler whose JSON body is validated by the schema. */
export function apiRoute<S extends z.ZodTypeAny>(
  handler: ValidatedHandler<S>,
  options: { body: S },
): (request: Request) => Promise<Response>;
export function apiRoute(
  handler: ApiHandler | ValidatedHandler<z.ZodTypeAny>,
  options?: { body?: z.ZodTypeAny },
): (request: Request) => Promise<Response> {
  return (request) =>
    run(request, async (req, context) => {
      if (!options?.body) {
        return (handler as ApiHandler)(req, context);
      }
      const body = await parseJsonBody(req, options.body);
      return (handler as ValidatedHandler<z.ZodTypeAny>)(req, context, body);
    });
}
