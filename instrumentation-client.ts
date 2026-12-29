// Browser Sentry initialisation, loaded by Next.js before the app
// becomes interactive. Reads the public DSN and Vercel environment;
// stays completely inert when NEXT_PUBLIC_SENTRY_DSN is not set, so
// local development and CI never talk to Sentry.
import * as Sentry from '@sentry/nextjs';

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1,
    // SDK v11 replaced sendDefaultPii with dataCollection; userInfo
    // is the switch that populated user.* fields (ip, id) by default.
    dataCollection: { userInfo: false },
  });
}
