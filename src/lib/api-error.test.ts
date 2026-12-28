// API error shape: every failure a route handler can produce collapses
// to { error: { code, message, field? } } — ApiError keeps its status
// and field, a missing env var is a 503, and anything unexpected is a
// 500 that never leaks a stack trace.
import { describe, expect, it } from 'vitest';
import { apiErrorResponse, ApiError } from './api-error';
import { EnvError } from './env';

describe('apiErrorResponse', () => {
  it('returns the ApiError code, message key, field and status', async () => {
    const res = apiErrorResponse(
      new ApiError('validation_failed', 400, 'apiErrors.validationFailed', 'email'),
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: {
        code: 'validation_failed',
        message: 'apiErrors.validationFailed',
        field: 'email',
      },
    });
  });

  it('omits field on non-validation errors', async () => {
    const res = apiErrorResponse(
      new ApiError('not_found', 404, 'apiErrors.notFound'),
    );
    const body = await res.json();
    expect(body.error.field).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain('field');
  });

  it('maps a missing environment variable to 503 service_unavailable', async () => {
    const res = apiErrorResponse(new EnvError('DATABASE_URL', 'is not set'));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      error: {
        code: 'service_unavailable',
        message: 'apiErrors.serviceUnavailable',
      },
    });
  });

  it('maps an unexpected error to 500 internal_error', async () => {
    const res = apiErrorResponse(new Error('prisma exploded'));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error.code).toBe('internal_error');
    expect(JSON.stringify(body)).not.toContain('prisma exploded');
  });
});
