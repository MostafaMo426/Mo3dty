// Next.js instrumentation hook. register() loads the Sentry config for
// whichever runtime is booting — Node.js or Edge — and onRequestError
// forwards unhandled errors from route handlers and server components
// to Sentry. Both exports are required by the App Router contract.
import * as Sentry from '@sentry/nextjs';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}

export const onRequestError = Sentry.captureRequestError;
