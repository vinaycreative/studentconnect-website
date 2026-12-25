import { BackendApiError, backendRequest } from "../../lib/http.ts";
import { normalizeHostnameValue } from "./hostname.ts";
import {
  courseSlugSchema,
  publicCourseCatalogSchema,
  publicCourseDetailSchema,
  type PublicCourseCatalogLookupResult,
  type PublicCourseDetailLookupResult,
} from "./course.schema.ts";
import { publicPagePayloadSchema } from "./page.schema.ts";
import type { PublicPageLookupResult } from "./page.types.ts";
import {
  publicSitemapSchema,
  type PublicSitemapLookupResult,
} from "./seo.schema.ts";
import {
  publicWebsiteConfigSchema,
  resolveWebsiteResponseSchema,
  websiteSlugSchema,
} from "./schema.ts";
import type {
  PublicPageId,
  WebsiteConfigLookupResult,
  WebsiteLookupResult,
} from "./types.ts";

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

/**
 * Fetches the published public website shell/configuration for a resolved slug.
 * Calls `GET /v1/public/websites/:slug` via `backendRequest()` (`cache: 'no-store'`).
 * Verifies the returned `slug` matches the requested slug so mismatched responses fail closed.
 */
export async function fetchPublicWebsiteConfig(
  slug: string,
  options: ResolveWebsiteOptions = {}
): Promise<WebsiteConfigLookupResult> {
  const parsedSlug = websiteSlugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return { status: "not_found", slug };
  }

  const safeSlug = parsedSlug.data;

  try {
    const config = await backendRequest(
      `/v1/public/websites/${encodeURIComponent(safeSlug)}`,
      {
        schema: publicWebsiteConfigSchema,
        baseUrl: options.baseUrl,
        timeoutMs: options.timeoutMs,
        signal: options.signal,
      }
    );

    if (config.slug !== safeSlug) {
      return {
        status: "service_error",
        slug: safeSlug,
        errorCode: "WEBSITE_SLUG_MISMATCH",
      };
    }

    return { status: "available", config };
  } catch (error) {
    if (error instanceof BackendApiError) {
      if (error.status === 404) {
        return { status: "not_found", slug: safeSlug };
      }

      if (
        error.status === 403 ||
        error.status === 410 ||
        error.code === "WEBSITE_UNAVAILABLE" ||
        error.code === "INSTITUTE_UNAVAILABLE"
      ) {
        return { status: "unavailable", slug: safeSlug };
      }

      return {
        status: "service_error",
        slug: safeSlug,
        errorCode: error.code,
      };
    }

    return {
      status: "service_error",
      slug: safeSlug,
      errorCode: "CONFIG_FETCH_ERROR",
    };
  }
}

/**
 * Fetches an enabled public page projection (`GET /v1/public/websites/:slug/pages/:page`)
 * via `backendRequest()` (`cache: 'no-store'`).
 */
export async function fetchPublicPage(
  slug: string,
  page: PublicPageId,
  options: ResolveWebsiteOptions = {}
): Promise<PublicPageLookupResult> {
  const parsedSlug = websiteSlugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return { status: "not_found", slug, page };
  }

  const safeSlug = parsedSlug.data;

  try {
    const data = await backendRequest(
      `/v1/public/websites/${encodeURIComponent(safeSlug)}/pages/${encodeURIComponent(page)}`,
      {
        schema: publicPagePayloadSchema,
        baseUrl: options.baseUrl,
        timeoutMs: options.timeoutMs,
        signal: options.signal,
      }
    );

    if (data.page !== page) {
      return {
        status: "service_error",
        slug: safeSlug,
        page,
        errorCode: "PUBLIC_PAGE_MISMATCH",
      };
    }

    return { status: "available", data };
  } catch (error) {
    if (error instanceof BackendApiError) {
      if (error.status === 404) {
        return { status: "not_found", slug: safeSlug, page };
      }

      if (
        error.status === 403 ||
        error.status === 410 ||
        error.code === "WEBSITE_UNAVAILABLE" ||
        error.code === "INSTITUTE_UNAVAILABLE"
      ) {
        return { status: "unavailable", slug: safeSlug, page };
      }

      return {
        status: "service_error",
        slug: safeSlug,
        page,
        errorCode: error.code,
      };
    }

    return {
      status: "service_error",
      slug: safeSlug,
      page,
      errorCode: "PAGE_FETCH_ERROR",
    };
  }
}

export interface FetchPublicCoursesOptions extends ResolveWebsiteOptions {
  limit?: number;
  offset?: number;
}

/**
 * Fetches eligible published courses (`GET /v1/public/websites/:slug/courses`)
 * via `backendRequest()` (`cache: 'no-store'`).
 */
export async function fetchPublicCourses(
  slug: string,
  options: FetchPublicCoursesOptions = {}
): Promise<PublicCourseCatalogLookupResult> {
  const parsedSlug = websiteSlugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return { status: "not_found", slug };
  }

  const safeSlug = parsedSlug.data;
  const limit = Math.min(50, Math.max(1, Math.trunc(options.limit ?? 12)));
  const offset = Math.min(100_000, Math.max(0, Math.trunc(options.offset ?? 0)));

  try {
    const data = await backendRequest(
      `/v1/public/websites/${encodeURIComponent(safeSlug)}/courses`,
      {
        query: { limit, offset },
        schema: publicCourseCatalogSchema,
        baseUrl: options.baseUrl,
        timeoutMs: options.timeoutMs,
        signal: options.signal,
      }
    );

    return { status: "available", data };
  } catch (error) {
    if (error instanceof BackendApiError) {
      if (error.status === 404) {
        return { status: "not_found", slug: safeSlug };
      }

      if (
        error.status === 403 ||
        error.status === 410 ||
        error.code === "WEBSITE_UNAVAILABLE" ||
        error.code === "INSTITUTE_UNAVAILABLE"
      ) {
        return { status: "unavailable", slug: safeSlug };
      }

      return {
        status: "service_error",
        slug: safeSlug,
        errorCode: error.code,
      };
    }

    return {
      status: "service_error",
      slug: safeSlug,
      errorCode: "COURSES_FETCH_ERROR",
    };
  }
}

/**
 * Fetches a single eligible published course (`GET /v1/public/websites/:slug/courses/:courseSlug`)
 * via `backendRequest()` (`cache: 'no-store'`), verifying the echoed course slug matches.
 */
export async function fetchPublicCourse(
  slug: string,
  courseSlug: string,
  options: ResolveWebsiteOptions = {}
): Promise<PublicCourseDetailLookupResult> {
  const parsedSlug = websiteSlugSchema.safeParse(slug);
  const parsedCourseSlug = courseSlugSchema.safeParse(courseSlug);
  if (!parsedSlug.success || !parsedCourseSlug.success) {
    return { status: "not_found", slug, courseSlug };
  }

  const safeSlug = parsedSlug.data;
  const safeCourseSlug = parsedCourseSlug.data;

  try {
    const data = await backendRequest(
      `/v1/public/websites/${encodeURIComponent(safeSlug)}/courses/${encodeURIComponent(safeCourseSlug)}`,
      {
        schema: publicCourseDetailSchema,
        baseUrl: options.baseUrl,
        timeoutMs: options.timeoutMs,
        signal: options.signal,
      }
    );

    if (data.course.slug !== safeCourseSlug) {
      return {
        status: "service_error",
        slug: safeSlug,
        courseSlug: safeCourseSlug,
        errorCode: "PUBLIC_COURSE_MISMATCH",
      };
    }

    return { status: "available", course: data.course };
  } catch (error) {
    if (error instanceof BackendApiError) {
      if (error.status === 404) {
        return { status: "not_found", slug: safeSlug, courseSlug: safeCourseSlug };
      }

      if (
        error.status === 403 ||
        error.status === 410 ||
        error.code === "WEBSITE_UNAVAILABLE" ||
        error.code === "INSTITUTE_UNAVAILABLE"
      ) {
        return { status: "unavailable", slug: safeSlug, courseSlug: safeCourseSlug };
      }

      return {
        status: "service_error",
        slug: safeSlug,
        courseSlug: safeCourseSlug,
        errorCode: error.code,
      };
    }

    return {
      status: "service_error",
      slug: safeSlug,
      courseSlug: safeCourseSlug,
      errorCode: "COURSE_FETCH_ERROR",
    };
  }
}

/**
 * Fetches tenant-scoped JSON sitemap inventory (`GET /v1/public/websites/:slug/sitemap`)
 * via `backendRequest()` (`cache: 'no-store'`).
 */
export async function fetchPublicSitemap(
  slug: string,
  options: ResolveWebsiteOptions = {}
): Promise<PublicSitemapLookupResult> {
  const parsedSlug = websiteSlugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return { status: "not_found", slug };
  }

  const safeSlug = parsedSlug.data;

  try {
    const data = await backendRequest(
      `/v1/public/websites/${encodeURIComponent(safeSlug)}/sitemap`,
      {
        schema: publicSitemapSchema,
        baseUrl: options.baseUrl,
        timeoutMs: options.timeoutMs,
        signal: options.signal,
      }
    );

    return { status: "available", data };
  } catch (error) {
    if (error instanceof BackendApiError) {
      if (error.status === 404) {
        return { status: "not_found", slug: safeSlug };
      }

      if (
        error.status === 403 ||
        error.status === 410 ||
        error.code === "WEBSITE_UNAVAILABLE" ||
        error.code === "INSTITUTE_UNAVAILABLE"
      ) {
        return { status: "unavailable", slug: safeSlug };
      }

      return {
        status: "service_error",
        slug: safeSlug,
        errorCode: error.code,
      };
    }

    return {
      status: "service_error",
      slug: safeSlug,
      errorCode: "SITEMAP_FETCH_ERROR",
    };
  }
}
