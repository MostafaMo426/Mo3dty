import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Root layout lives under the dynamic [locale] segment, so unmatched
    // URLs need global-not-found.js to render a real localized 404.
    globalNotFound: true,
  },
};

// Sentry build integration: org/project identify the Sentry project,
// authToken enables source-map upload (only attempted when the token is
// present — local builds skip it), silent keeps CI as the only noisy
// environment.
export default withSentryConfig(nextConfig, {
  org: "mo3dty",
  project: "mo3dty",
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  sourcemaps: {
    disable: !process.env.SENTRY_AUTH_TOKEN,
  },
});
