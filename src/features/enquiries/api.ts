import { backendRequest } from "../../lib/http.ts";
import { websiteSlugSchema } from "../website/schema.ts";
import { publicEnquiryResponseSchema } from "./schema.ts";
import type {
  EnquirySubmissionPayload,
  EnquirySubmissionResponse,
} from "./types.ts";

export interface SubmitEnquiryOptions {
  baseUrl?: string;
  timeoutMs?: number;
  idempotencyKey?: string;
}

/**
 * Submits a validated public admission enquiry to `POST /v1/public/websites/:slug/enquiries`.
 * Server-only: callers must pass a slug obtained from trusted server-side hostname resolution.
 */
export async function submitPublicEnquiry(
  slug: string,
  payload: EnquirySubmissionPayload,
  options: SubmitEnquiryOptions = {}
): Promise<EnquirySubmissionResponse> {
  const safeSlug = websiteSlugSchema.parse(slug);
  const headers: HeadersInit = {};
  if (options.idempotencyKey && !payload.idempotency_key) {
    headers["Idempotency-Key"] = options.idempotencyKey;
  }

  return backendRequest(
    `/v1/public/websites/${encodeURIComponent(safeSlug)}/enquiries`,
    {
      method: "POST",
      headers,
      body: payload,
      schema: publicEnquiryResponseSchema,
      baseUrl: options.baseUrl,
      timeoutMs: options.timeoutMs,
    }
  );
}
