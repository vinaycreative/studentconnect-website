import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Conservative defaults for multi-tenant safety: disable persistent component caching
  // and image optimization caching until tenant isolation & revocation invalidation are verified.
  cacheComponents: false,
  partialPrefetching: false,
  images: {
    unoptimized: true,
  },
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
