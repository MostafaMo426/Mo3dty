// POST /api/auth/resend-confirmation — issue a fresh confirmation
// link for an unverified account. Rate limited per email and per IP;
// the response is identical for unknown and verified addresses.
import { apiRoute } from '@/features/api/api-route';
import { resendConfirmation } from '@/features/auth/resend-confirmation';
import { resendConfirmationBodySchema } from '@/features/auth/auth-schemas';
import { clientIp } from '@/lib/request-context';

export const POST = apiRoute(
  async (request, _context, body) => {
    const result = await resendConfirmation({
      email: body.email,
      ipAddress: clientIp(request),
    });
    return Response.json(result);
  },
  { body: resendConfirmationBodySchema },
);
