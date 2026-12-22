import type { NextConfig } from "next";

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

export default nextConfig;
