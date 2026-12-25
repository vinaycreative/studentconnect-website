import { cache } from "react";
import { headers } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { assertServerRuntime } from "../../lib/env.ts";
import {
  fetchPublicCourse,
  fetchPublicCourses,
  fetchPublicPage,
  fetchPublicWebsiteConfig,
  resolveWebsiteByHostname,
} from "./api.ts";
import type {
  PublicCourseCatalogLookupResult,
  PublicCourseDetailLookupResult,
} from "./course.schema.ts";
import {
  buildCanonicalRedirectUrl,
  readTrustedRequestHost,
  type RouteSearchParams,
} from "./hostname.ts";
import type { PublicPageLookupResult } from "./page.types.ts";
import {
  WebsiteServiceError,
  type PublicPageId,
  type PublicWebsiteShellResolution,
  type ResolvedWebsiteContext,
  type WebsiteConfigLookupResult,
  type WebsiteLookupResult,
  type WebsiteRouteResolution,
} from "./types.ts";

/**
 * Request-scoped (single render pass) tenant lookup deduplicated via React `cache()`.
 * Never persists state across requests and always fetches with `cache: 'no-store'`.
 */
const lookupCurrentWebsite = cache(async (): Promise<{
  resolution: WebsiteLookupResult;
  port: string | null;
}> => {
  assertServerRuntime("src/features/website/resolve.ts");
  const requestHeaders = await headers();
  const parsedHost = readTrustedRequestHost(requestHeaders);

  if (!parsedHost) {
    return {
      resolution: { status: "not_found", requestedHostname: null },
      port: null,
    };
  }

  const resolution = await resolveWebsiteByHostname(parsedHost.hostname);
  return { resolution, port: parsedHost.port };
});

/**
 * Request-scoped (single render pass) published global config fetch deduplicated via React `cache()`.
 */
export const lookupPublicWebsiteConfig = cache(
  async (slug: string): Promise<WebsiteConfigLookupResult> => {
    assertServerRuntime("src/features/website/resolve.ts");
    return fetchPublicWebsiteConfig(slug);
  }
);

/**
 * Request-scoped (single render pass) published page fetch deduplicated via React `cache()`.
 */
export const lookupPublicPage = cache(
  async (slug: string, page: PublicPageId): Promise<PublicPageLookupResult> => {
    assertServerRuntime("src/features/website/resolve.ts");
    return fetchPublicPage(slug, page);
  }
);

/**
 * Request-scoped (single render pass) published course catalog fetch deduplicated via React `cache()`.
 */
export const lookupPublicCourses = cache(
  async (
    slug: string,
    limit: number,
    offset: number
  ): Promise<PublicCourseCatalogLookupResult> => {
    assertServerRuntime("src/features/website/resolve.ts");
    return fetchPublicCourses(slug, { limit, offset });
  }
);

/**
 * Request-scoped (single render pass) published course detail fetch deduplicated via React `cache()`.
 */
export const lookupPublicCourse = cache(
  async (
    slug: string,
    courseSlug: string
  ): Promise<PublicCourseDetailLookupResult> => {
    assertServerRuntime("src/features/website/resolve.ts");
    return fetchPublicCourse(slug, courseSlug);
  }
);

/**
 * Returns the raw request-scoped resolution result for the current HTTP request.
 * Safe to call from multiple Server Components or `generateMetadata()` in one render.
 */
export async function getCurrentWebsiteResolution(): Promise<WebsiteLookupResult> {
  const { resolution } = await lookupCurrentWebsite();
  return resolution;
}

/**
 * Evaluates tenant resolution together with canonical redirect rules for a route.
 * Does not throw Next.js navigation interrupts directly so callers can inspect the outcome.
 */
export async function resolveWebsiteForRoute(input: {
  pathname: string;
  searchParams?: RouteSearchParams;
}): Promise<WebsiteRouteResolution> {
  const { resolution, port } = await lookupCurrentWebsite();

  if (resolution.status !== "available") {
    return resolution;
  }

  const destination = buildCanonicalRedirectUrl({
    requestedHostname: resolution.website.requestedHostname,
    primaryHostname: resolution.website.primaryHostname,
    redirectRequired: resolution.website.redirectRequired,
    pathname: input.pathname,
    searchParams: input.searchParams,
    devPort: port,
  });

  if (destination) {
    return {
      status: "redirect",
      website: resolution.website,
      destination,
    };
  }

  return resolution;
}

/**
 * Enforces canonical redirect, 404 not-found, and service-error handling for a page route.
 * Returns the resolved website context for an available primary hostname, or `null` when
 * the backend explicitly indicates an unavailable state that the route should render neutrally.
 */
export async function enforceWebsiteRouteResolution(input: {
  pathname: string;
  searchParams?: RouteSearchParams;
}): Promise<ResolvedWebsiteContext | null> {
  const result = await resolveWebsiteForRoute(input);

  switch (result.status) {
    case "redirect":
      permanentRedirect(result.destination);
    case "not_found":
      notFound();
    case "unavailable":
      return null;
    case "service_error":
      throw new WebsiteServiceError(result.errorCode);
    case "available":
      return result.website;
  }
}

/**
 * Resolves the incoming hostname, enforces canonical redirects / 404 / service errors,
 * and loads the published global website shell configuration for shared templates.
 */
export async function resolvePublicWebsiteShell(input: {
  pathname: string;
  searchParams?: RouteSearchParams;
}): Promise<PublicWebsiteShellResolution> {
  const website = await enforceWebsiteRouteResolution(input);
  if (!website) {
    return { status: "unavailable" };
  }

  const configResult = await lookupPublicWebsiteConfig(website.slug);
  switch (configResult.status) {
    case "not_found":
      notFound();
    case "unavailable":
      return { status: "unavailable" };
    case "service_error":
      throw new WebsiteServiceError(configResult.errorCode);
    case "available":
      return {
        status: "ready",
        website,
        config: configResult.config,
      };
  }
}
