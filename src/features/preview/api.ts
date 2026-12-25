import { BackendApiError, backendRequest } from "../../lib/http.ts";
import { draftPreviewResponseSchema } from "./schema.ts";
import type { DraftPreviewLookupResult } from "./types.ts";

export async function fetchAuthorizedDraftPreview(
  previewCredential: string,
  baseUrl?: string
): Promise<DraftPreviewLookupResult> {
  if (!/^[A-Za-z0-9_-]{40,80}$/.test(previewCredential)) {
    return { status: "unauthorized" };
  }
  try {
    const data = await backendRequest("/v1/public/website-previews/current", {
      headers: { Authorization: `Bearer ${previewCredential}` },
      schema: draftPreviewResponseSchema,
      baseUrl,
    });
    return { status: "available", data };
  } catch (error) {
    if (error instanceof BackendApiError) {
      if (error.status === 401) return { status: "unauthorized" };
      if (error.status === 403) return { status: "forbidden" };
      if (error.status === 404) return { status: "not_found" };
      return { status: "service_error", errorCode: error.code };
    }
    return { status: "service_error", errorCode: "PREVIEW_FETCH_ERROR" };
  }
}
