import type { Metadata } from "next";
import { isValidNormalizedHostname, normalizeRedirectPath } from "./hostname.ts";
import { resolvePublicAssetProxySrc } from "./links.ts";
import type { PublicPageSeo } from "./page.types.ts";
import type { PublicSitemapPayload } from "./seo.schema.ts";
import type { PublicWebsiteConfig } from "./types.ts";

const GOOGLE_VERIFICATION_PATTERN = /^[A-Za-z0-9_-]{1,200}$/;

export function buildNoIndexMetadata(title = "StudentConnect Website"): Metadata {
  return {
    title,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export function sanitizeVerificationToken(
  token: string | null | undefined
): string | null {
  if (typeof token !== "string") {
    return null;
  }
  const trimmed = token.trim();
  if (!trimmed || !GOOGLE_VERIFICATION_PATTERN.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function buildCanonicalOrigin(primaryHostname: string): string | null {
  if (!isValidNormalizedHostname(primaryHostname)) {
    return null;
  }
  const baseDomain = process.env.WEBSITE_BASE_DOMAIN?.trim().toLowerCase().replace(/\.$/, "") || "studentconnect.com";
  const isLocalDefault = process.env.NODE_ENV === "development" && baseDomain === "localhost" && primaryHostname.endsWith(".localhost");
  const port = isLocalDefault ? process.env.PORT : undefined;
  if (isLocalDefault && (!port || !/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535)) return null;
  return `${isLocalDefault ? "http" : "https"}://${primaryHostname}${port ? `:${port}` : ""}`;
}

/**
 * Generates an absolute HTTPS canonical URL on the backend-authoritative
 * effective primary hostname, excluding query/tracking parameters.
 */
export function buildCanonicalUrl(
  primaryHostname: string,
  pathname: string
): string | null {
  const origin = buildCanonicalOrigin(primaryHostname);
  if (!origin) {
    return null;
  }
  const safePath = normalizeRedirectPath(pathname);
  const url = new URL(safePath, origin);
  return url.origin === origin ? url.toString() : null;
}

export function resolveAbsolutePublicAssetUrl(
  primaryHostname: string,
  assetUrl: string | null | undefined,
  expectedSlug: string
): string | null {
  const origin = buildCanonicalOrigin(primaryHostname);
  if (!origin) {
    return null;
  }
  const proxy = resolvePublicAssetProxySrc(assetUrl, expectedSlug);
  if (!proxy) {
    return null;
  }
  return `${origin}${proxy.src}`;
}

export function parseRobotsDirective(
  indexingEnabled: boolean,
  robots?: string | null
): { index: boolean; follow: boolean } {
  if (!indexingEnabled) {
    return { index: false, follow: true };
  }
  if (typeof robots === "string") {
    const normalized = robots.toLowerCase();
    const index = !normalized.includes("noindex");
    const follow = !normalized.includes("nofollow");
    return { index, follow };
  }
  return { index: true, follow: true };
}

export interface BuildWebsitePageMetadataInput {
  config: PublicWebsiteConfig;
  pageSeo?: Partial<PublicPageSeo> | null;
  fallbackTitle?: string;
  pathname: string;
  ogType?: "website" | "article";
}

/**
 * Builds Next.js `Metadata` for a resolved published institute route using
 * backend-authoritative SEO fields and safe fallbacks without duplicating the
 * institute name in titles.
 */
export function buildWebsitePageMetadata({
  config,
  pageSeo,
  fallbackTitle,
  pathname,
  ogType = "website",
}: BuildWebsitePageMetadataInput): Metadata {
  const displayName = config.branding.display_name;
  const primaryHostname = config.effective_primary_hostname;

  const resolvedTitle =
    pageSeo?.title?.trim() ||
    config.seo.title?.trim() ||
    (fallbackTitle ? `${fallbackTitle} | ${displayName}` : displayName);

  const resolvedDescription =
    pageSeo?.description?.trim() ||
    config.seo.description?.trim() ||
    config.footer.institute_description?.trim() ||
    undefined;

  const canonical =
    buildCanonicalUrl(primaryHostname, pathname) ?? undefined;

  const socialImageUrl =
    resolveAbsolutePublicAssetUrl(
      primaryHostname,
      pageSeo?.social_image_url ?? config.seo.social_image_url,
      config.slug
    ) ??
    resolveAbsolutePublicAssetUrl(
      primaryHostname,
      config.branding.logo_url,
      config.slug
    );

  const faviconUrl =
    resolveAbsolutePublicAssetUrl(
      primaryHostname,
      config.branding.favicon_url,
      config.slug
    ) ??
    resolveAbsolutePublicAssetUrl(
      primaryHostname,
      config.branding.logo_url,
      config.slug
    );

  const indexingEnabled =
    !config.effective_primary_hostname.endsWith(".localhost") &&
    (pageSeo?.indexing_enabled ?? config.seo.indexing_enabled);
  const robotsDirective = parseRobotsDirective(
    indexingEnabled,
    pageSeo?.robots ?? config.seo.robots
  );

  const verificationToken = sanitizeVerificationToken(
    config.seo.google_verification
  );

  const metadata: Metadata = {
    title: resolvedTitle,
    description: resolvedDescription,
    robots: robotsDirective,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: ogType,
      title: resolvedTitle,
      description: resolvedDescription,
      url: canonical,
      siteName: displayName,
      images: socialImageUrl
        ? [{ url: socialImageUrl, alt: resolvedTitle }]
        : undefined,
    },
    twitter: {
      card: socialImageUrl ? "summary_large_image" : "summary",
      title: resolvedTitle,
      description: resolvedDescription,
      images: socialImageUrl ? [socialImageUrl] : undefined,
    },
    icons: faviconUrl ? { icon: faviconUrl, shortcut: faviconUrl } : undefined,
    verification: verificationToken
      ? { google: verificationToken }
      : undefined,
  };

  return metadata;
}

export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Generates tenant-scoped XML sitemap strictly from validated HTTPS URLs on
 * `payload.hostname`. Emits no fabricated lastmod, priority, or changefreq.
 * Returns an empty `<urlset>` when `indexing_enabled` is false.
 */
export function buildXmlSitemap(payload: PublicSitemapPayload): string {
  const expectedOrigin = buildCanonicalOrigin(payload.hostname);
  const safeUrls: string[] = [];

  if (payload.indexing_enabled && expectedOrigin) {
    const seen = new Set<string>();
    for (const entry of payload.urls) {
      let parsed: URL;
      try {
        parsed = new URL(entry.loc);
      } catch {
        continue;
      }
      if (parsed.protocol !== "https:" || parsed.origin !== expectedOrigin) {
        continue;
      }
      const normalized = `${parsed.origin}${parsed.pathname}`;
      if (!seen.has(normalized)) {
        seen.add(normalized);
        safeUrls.push(normalized);
      }
    }
  }

  const urlNodes = safeUrls
    .map((loc) => `  <url><loc>${escapeXml(loc)}</loc></url>`)
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...(urlNodes ? [urlNodes] : []),
    "</urlset>",
  ].join("\n");
}

/**
 * Generates tenant-scoped `robots.txt`.
 * - Unknown / unavailable websites receive `Disallow: /` with no sitemap URL.
 * - Indexable websites expose `Allow: /`, disallow internal paths, and include canonical `Sitemap:`.
 * - Non-indexable published websites keep `Allow: /` (so crawlers can discover `noindex`) and omit `Sitemap:`.
 */
export function buildRobotsTxt(input: {
  available: boolean;
  indexingEnabled?: boolean;
  primaryHostname?: string;
}): string {
  if (input.primaryHostname?.endsWith(".localhost")) {
    return ["User-agent: *", "Disallow: /", ""].join("\n");
  }
  if (!input.available) {
    return ["User-agent: *", "Disallow: /", ""].join("\n");
  }

  const lines = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /preview/",
    "Disallow: /design-system",
  ];

  const origin =
    input.indexingEnabled && input.primaryHostname
      ? buildCanonicalOrigin(input.primaryHostname)
      : null;

  if (origin) {
    lines.push("", `Sitemap: ${origin}/sitemap.xml`);
  }

  lines.push("");
  return lines.join("\n");
}
