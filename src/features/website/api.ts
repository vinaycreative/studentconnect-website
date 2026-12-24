import { BackendApiError, backendRequest } from "../../lib/http.ts";
import { normalizeHostnameValue } from "./hostname.ts";
import { resolveWebsiteResponseSchema } from "./schema.ts";
import type { WebsiteLookupResult } from "./types.ts";

export interface ResolveWebsiteOptions {
  /** Internal/testing override; defaults to validated BACKEND_API_BASE_URL. */
  baseUrl?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
}

/**
 * Resolves a normalized hostname through the authoritative StudentConnect backend.
 *
 * Security & caching invariants:
 * - Always calls `backendRequest()` which enforces `cache: 'no-store'`.
 * - Verifies that the backend echoed the exact requested normalized hostname
 *   before accepting the resolved tenant identity (prevents response-mismatch leakage).
 * - Preserves the backend's collapsed `404 WEBSITE_NOT_FOUND` response across
 *   unknown, unverified, disconnected, draft, unpublished, suspended, and unentitled states.
 * - Never falls back to another tenant on error.
 */
export async function resolveWebsiteByHostname(
  rawHostname: string | null | undefined,
  options: ResolveWebsiteOptions = {}
): Promise<WebsiteLookupResult> {
  const normalizedHostname = normalizeHostnameValue(rawHostname);
  if (!normalizedHostname) {
    return { status: "not_found", requestedHostname: null };
  }

  try {
    const data = await backendRequest("/v1/public/websites/resolve", {
      query: { hostname: normalizedHostname },
      schema: resolveWebsiteResponseSchema,
      baseUrl: options.baseUrl,
      timeoutMs: options.timeoutMs,
      signal: options.signal,
    });

    // Fail closed if an intermediary or misbehaving upstream echoes a different host.
    if (data.requested_hostname !== normalizedHostname) {
      return {
        status: "service_error",
        requestedHostname: normalizedHostname,
        errorCode: "HOSTNAME_MISMATCH",
      };
    }

    return {
      status: "available",
      website: {
        slug: data.slug,
        requestedHostname: data.requested_hostname,
        primaryHostname: data.primary_hostname,
        redirectRequired: data.redirect_required,
        availability: "available",
      },
    };
  } catch (error) {
    if (error instanceof BackendApiError) {
      if (error.status === 404 && error.code === "WEBSITE_NOT_FOUND") {
        return { status: "not_found", requestedHostname: normalizedHostname };
      }

      if (error.status === 404 || error.status === 400) {
        return { status: "not_found", requestedHostname: normalizedHostname };
      }

      if (
        error.status === 403 ||
        error.status === 410 ||
        error.code === "WEBSITE_UNAVAILABLE" ||
        error.code === "INSTITUTE_UNAVAILABLE"
      ) {
        return { status: "unavailable", requestedHostname: normalizedHostname };
      }

      return {
        status: "service_error",
        requestedHostname: normalizedHostname,
        errorCode: error.code,
      };
    }

    return {
      status: "service_error",
      requestedHostname: normalizedHostname,
      errorCode: "RESOLUTION_ERROR",
    };
  }
}
