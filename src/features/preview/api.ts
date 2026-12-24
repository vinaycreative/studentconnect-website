import { z } from "zod";
import { BackendApiError, backendRequest } from "../../lib/http.ts";
import { draftPreviewResponseSchema } from "./schema.ts";
import type { DraftPreviewLookupResult } from "./types.ts";

const uuidSchema = z.string().uuid();

export interface FetchDraftPreviewOptions {
  instituteId: string;
  accessToken: string;
  baseUrl?: string;
  timeoutMs?: number;
}

/**
 * Server-only client for the actual authenticated backend draft preview API:
 * `GET /v1/institutes/:instituteId/website/preview`.
 *
 * Security invariants:
 * - Always sends `Authorization: Bearer <token>` and `X-Institute-Id` via HTTP headers.
 * - Never accepts or logs credentials in URL query strings.
 * - Always uses `cache: 'no-store'` via `backendRequest()`.
 */
export async function fetchAuthenticatedDraftPreview(
  options: FetchDraftPreviewOptions
): Promise<DraftPreviewLookupResult> {
  const parsedId = uuidSchema.safeParse(options.instituteId);
  if (!parsedId.success || !options.accessToken.trim()) {
    return { status: "unauthorized" };
  }

  try {
    const data = await backendRequest(
      `/v1/institutes/${encodeURIComponent(parsedId.data)}/website/preview`,
      {
        headers: {
          Authorization: `Bearer ${options.accessToken.trim()}`,
          "X-Institute-Id": parsedId.data,
        },
        schema: draftPreviewResponseSchema,
        baseUrl: options.baseUrl,
        timeoutMs: options.timeoutMs,
      }
    );

    return { status: "available", data };
  } catch (error) {
    if (error instanceof BackendApiError) {
      if (error.status === 401) {
        return { status: "unauthorized" };
      }
      if (error.status === 403) {
        return { status: "forbidden" };
      }
      if (error.status === 404) {
        return { status: "not_found" };
      }
      return { status: "service_error", errorCode: error.code };
    }
    return { status: "service_error", errorCode: "PREVIEW_FETCH_ERROR" };
  }
}
