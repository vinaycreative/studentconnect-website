import type { NextConfig } from "next";

function parseAllowedPreviewFrameAncestors(): string | null {
  const raw = process.env.CRM_PREVIEW_ALLOWED_ORIGINS?.trim();
  if (!raw) {
    return null;
  }
  const origins: string[] = [];
  for (const part of raw.split(",")) {
    const candidate = part.trim();
    if (!candidate) {
      continue;
    }
    try {
      const parsed = new URL(candidate);
      const isHttps = parsed.protocol === "https:";
      const isLocalHttp =
        parsed.protocol === "http:" &&
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
      if (
        (isHttps || isLocalHttp) &&
        !parsed.username &&
        !parsed.password &&
        parsed.pathname === "/" &&
        !parsed.search &&
        !parsed.hash
      ) {
        origins.push(parsed.origin);
      }
    } catch {
      // Ignore malformed origin entries instead of weakening frame-ancestors.
    }
  }
  return origins.length > 0 ? origins.join(" ") : null;
}

const previewFrameAncestors = parseAllowedPreviewFrameAncestors();

const previewSecurityHeaders = [
  { key: "Cache-Control", value: "private, no-store, max-age=0" },
  { key: "Pragma", value: "no-cache" },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
  { key: "Referrer-Policy", value: "no-referrer" },
  {
    key: "Content-Security-Policy",
    value: previewFrameAncestors
      ? `frame-ancestors 'self' ${previewFrameAncestors}`
      : "frame-ancestors 'none'",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Conservative defaults for multi-tenant safety: disable persistent component caching
  // and image optimization caching until tenant isolation & revocation invalidation are verified.
  cacheComponents: false,
  partialPrefetching: false,
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      { source: "/preview", headers: previewSecurityHeaders },
      { source: "/preview/:path*", headers: previewSecurityHeaders },
    ];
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
