import { cache } from "react";
import { headers } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { assertServerRuntime } from "../../lib/env.ts";
import { resolveWebsiteByHostname } from "./api.ts";
import {
  buildCanonicalRedirectUrl,
  readTrustedRequestHost,
  type RouteSearchParams,
} from "./hostname.ts";
import {
  WebsiteServiceError,
  type ResolvedWebsiteContext,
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
