// Server-runtime (Node.js) Sentry initialisation. Loaded from
// instrumentation.ts register() when NEXT_RUNTIME is nodejs. Reads the
// server-side DSN — never the NEXT_PUBLIC_ one — and stays inert when
// SENTRY_DSN is not set.
import * as Sentry from '@sentry/nextjs';

const dsn = process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV ?? 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1,
    // SDK v11 replaced sendDefaultPii with dataCollection; userInfo
    // is the switch that populated user.* fields (ip, id) by default.
    dataCollection: { userInfo: false },
  });
}
