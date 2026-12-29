// Tests for the one validation seam: a valid body parses to its typed
// value, a schema failure becomes validation_failed carrying the field
// and per-field reasons (never a stack trace), and a non-JSON body is
// bad_request.
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { parseJsonBody } from './validation';
import { ApiError, apiErrorResponse } from '@/lib/api-error';

const schema = z.object({
  name: z.string().min(2),
  nights: z.number().int().min(1),
});

function jsonRequest(body: string) {
  return new Request('http://localhost/api/x', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
  });
}

describe('parseJsonBody', () => {
  it('returns the parsed value when the body is valid', async () => {
    await expect(
      parseJsonBody(jsonRequest('{"name":"CAT","nights":3}'), schema),
    ).resolves.toEqual({ name: 'CAT', nights: 3 });
  });

  it('throws validation_failed with the field and reasons, not a stack', async () => {
    const failure = await parseJsonBody(
      jsonRequest('{"name":"x","nights":"three"}'),
      schema,
    ).catch((e: unknown) => e);
    expect(failure).toBeInstanceOf(ApiError);
    const err = failure as ApiError;
    expect(err.code).toBe('validation_failed');
    expect(err.status).toBe(400);
    expect(err.field).toBe('name');
    expect(err.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'name', reason: expect.any(String) }),
        expect.objectContaining({ field: 'nights', reason: 'invalid_type' }),
      ]),
    );
  });

  it('serializes through apiErrorResponse without a stack trace', async () => {
    const failure = await parseJsonBody(
      jsonRequest('{"name":"x","nights":"three"}'),
      schema,
    ).catch((e: unknown) => e);
    const res = apiErrorResponse(failure);
    expect(res.status).toBe(400);
    const body = (await res.json()) as Record<string, unknown>;
    expect(Object.keys(body.error as object).sort()).toEqual([
      'code',
      'field',
      'issues',
      'message',
    ]);
    expect(JSON.stringify(body)).not.toContain('ZodError');
  });

  it('throws bad_request when the body is not JSON', async () => {
    const failure = await parseJsonBody(jsonRequest('not json{'), schema).catch(
      (e: unknown) => e,
    );
    expect(failure).toBeInstanceOf(ApiError);
    expect((failure as ApiError).code).toBe('bad_request');
    expect((failure as ApiError).status).toBe(400);
  });
});
