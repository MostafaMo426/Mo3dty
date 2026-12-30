// Zod input schemas for the auth API routes — shape only (strings,
// formats, length caps). The password *policy* is a domain rule applied
// in the feature so its reason codes stay stable machine values.
// Length caps live in auth-field-limits.ts, shared with the form
// inputs' maxLength attributes.
import { z } from 'zod';
import { AUTH_FIELD_LIMITS } from './auth-field-limits';

export const signupBodySchema = z.object({
  name: z.string().trim().min(1).max(AUTH_FIELD_LIMITS.name),
  email: z.email().max(AUTH_FIELD_LIMITS.email),
  password: z.string().min(1).max(AUTH_FIELD_LIMITS.password),
  locale: z.enum(['ar', 'en']).optional(),
});

export const resendConfirmationBodySchema = z.object({
  email: z.email().max(AUTH_FIELD_LIMITS.email),
});
