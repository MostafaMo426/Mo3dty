// Zod input schemas for the auth API routes — shape only (strings,
// formats). The password *policy* is a domain rule applied in the
// feature so its reason codes stay stable machine values.
import { z } from 'zod';

export const signupBodySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  password: z.string().min(1).max(200),
  locale: z.enum(['ar', 'en']).optional(),
});

export const resendConfirmationBodySchema = z.object({
  email: z.email().max(254),
});
