// Edge-runtime Sentry initialisation. Loaded from instrumentation.ts
// register() when NEXT_RUNTIME is edge. Same settings as the Node
// config, reading the server-side SENTRY_DSN; inert when it is unset.
import * as Sentry from '@sentry/nextjs';

const dsn = process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.VERCEL_ENV ?? 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1,
    sendDefaultPii: false,
  });
}
