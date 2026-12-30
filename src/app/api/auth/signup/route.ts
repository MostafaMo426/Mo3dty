// POST /api/auth/signup — create an account and send the confirmation
// email. Thin shell over apiRoute: schema validation, request context
// (locale, request id, client IP for the audit trail) and the one
// error shape.
import { apiRoute } from '@/features/api/api-route';
import { signupAccount } from '@/features/auth/signup';
import { signupBodySchema } from '@/features/auth/auth-schemas';
import { clientIp } from '@/lib/request-context';
import type { Locale } from '@/lib/i18n';

export const POST = apiRoute(
  async (request, context, body) => {
    const result = await signupAccount({
      name: body.name,
      email: body.email,
      password: body.password,
      locale: (body.locale as Locale | undefined) ?? context.locale,
      ipAddress: clientIp(request),
      requestId: context.requestId,
    });
    return Response.json(result, { status: 201 });
  },
  { body: signupBodySchema },
);
