import { NextRequest, NextResponse } from "next/server";
import { BackendApiError } from "@/lib/http";
import {
  readTrustedRequestHost,
  resolveWebsiteByHostname,
} from "@/features/website";
import { submitPublicEnquiry } from "@/features/enquiries/api";
import {
  ENQUIRY_MAX_BODY_BYTES,
  extractEnquiryFieldErrors,
  publicEnquirySubmissionSchema,
  sanitizeLandingPath,
  sanitizeReferrerUrl,
} from "@/features/enquiries";

export const dynamic = "force-dynamic";

const SECURITY_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};

function jsonError(
  status: number,
  code: string,
  message: string,
  extra?: Record<string, unknown>
): NextResponse {
  return NextResponse.json(
    { error: { code, message, ...extra } },
    { status, headers: SECURITY_HEADERS }
  );
}

function mapBackendError(error: BackendApiError): NextResponse {
  switch (error.code) {
    case "VALIDATION_ERROR":
      return jsonError(
        400,
        "VALIDATION_ERROR",
        "Please check your enquiry details and try again."
      );
    case "SPAM_DETECTED":
      return jsonError(
        400,
        "SPAM_DETECTED",
        "We could not accept this submission. Please try again."
      );
    case "INVALID_COURSE_SELECTION":
      return jsonError(
        400,
        "INVALID_COURSE_SELECTION",
        "The selected course is no longer available. Please choose another option."
      );
    case "INVALID_BRANCH_SELECTION":
      return jsonError(
        400,
        "INVALID_BRANCH_SELECTION",
        "The selected branch is no longer available. Please choose another option."
      );
    case "COURSE_BRANCH_INCOMPATIBLE":
      return jsonError(
        400,
        "COURSE_BRANCH_INCOMPATIBLE",
        "The selected course is not available at that branch. Please update your selection."
      );
    case "INVALID_WEBSITE_HOSTNAME":
      return jsonError(
        400,
        "INVALID_WEBSITE_HOSTNAME",
        "Please reload the page and submit your enquiry again."
      );
    case "WEBSITE_NOT_FOUND":
    case "PUBLIC_ENQUIRY_UNAVAILABLE":
      if (error.status === 503) {
        return jsonError(
          503,
          "PUBLIC_ENQUIRY_UNAVAILABLE",
          "Enquiries are temporarily unavailable. Please try again shortly."
        );
      }
      return jsonError(
        404,
        "PUBLIC_ENQUIRY_UNAVAILABLE",
        "Online enquiries are not currently available for this website."
      );
    case "IDEMPOTENCY_KEY_REUSE":
      return jsonError(
        409,
        "IDEMPOTENCY_KEY_REUSE",
        "This submission conflicted with an earlier attempt. Please review your details and submit again."
      );
    case "PAYLOAD_TOO_LARGE":
      return jsonError(
        413,
        "PAYLOAD_TOO_LARGE",
        "Your enquiry message is too large. Please shorten it and try again."
      );
    case "RATE_LIMIT_EXCEEDED":
      return jsonError(
        429,
        "RATE_LIMIT_EXCEEDED",
        "Too many enquiry attempts. Please wait a minute and try again."
      );
    default:
      return jsonError(
        503,
        "SERVICE_UNAVAILABLE",
        "We could not submit your enquiry right now. Please try again shortly."
      );
  }
}

/**
 * Same-origin server-side admission enquiry submission handler.
 *
 * Security invariants:
 * - Derives target website strictly from trusted `Host` header (never from request body).
 * - Never forwards untrusted `X-Forwarded-For` / `X-Forwarded-Host` headers.
 * - Enforces 32 KiB payload cap, strict Zod schema validation, and `no-store`.
 * - Overwrites `attribution.hostname` server-side with the resolved hostname.
 * - Never exposes internal IDs, raw backend messages, or CRM contact existence.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const parsedHost = readTrustedRequestHost(request.headers);
  if (!parsedHost) {
    return jsonError(
      404,
      "PUBLIC_ENQUIRY_UNAVAILABLE",
      "Online enquiries are not currently available for this website."
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Unable to read enquiry request body."
    );
  }

  if (Buffer.byteLength(rawBody, "utf8") > ENQUIRY_MAX_BODY_BYTES) {
    return jsonError(
      413,
      "PAYLOAD_TOO_LARGE",
      "Your enquiry message is too large. Please shorten it and try again."
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Please provide a valid JSON enquiry payload."
    );
  }

  const parsedPayload = publicEnquirySubmissionSchema.safeParse(parsedJson);
  if (!parsedPayload.success) {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Please review the highlighted fields and try again.",
      { fieldErrors: extractEnquiryFieldErrors(parsedPayload.error.issues) }
    );
  }

  const resolved = await resolveWebsiteByHostname(parsedHost.hostname);
  if (resolved.status !== "available") {
    if (resolved.status === "service_error") {
      return jsonError(
        503,
        "SERVICE_UNAVAILABLE",
        "We could not submit your enquiry right now. Please try again shortly."
      );
    }
    return jsonError(
      404,
      "PUBLIC_ENQUIRY_UNAVAILABLE",
      "Online enquiries are not currently available for this website."
    );
  }

  const data = parsedPayload.data;
  const sanitizedAttribution = data.attribution
    ? {
        hostname: resolved.website.requestedHostname,
        ...(sanitizeLandingPath(data.attribution.landing_path)
          ? { landing_path: sanitizeLandingPath(data.attribution.landing_path) }
          : {}),
        ...(sanitizeReferrerUrl(data.attribution.referrer)
          ? { referrer: sanitizeReferrerUrl(data.attribution.referrer) }
          : {}),
        ...(data.attribution.utm_source ? { utm_source: data.attribution.utm_source } : {}),
        ...(data.attribution.utm_medium ? { utm_medium: data.attribution.utm_medium } : {}),
        ...(data.attribution.utm_campaign ? { utm_campaign: data.attribution.utm_campaign } : {}),
        ...(data.attribution.utm_content ? { utm_content: data.attribution.utm_content } : {}),
        ...(data.attribution.utm_term ? { utm_term: data.attribution.utm_term } : {}),
      }
    : { hostname: resolved.website.requestedHostname };

  const headerKey = request.headers.get("idempotency-key")?.trim();
  const safeHeaderKey =
    headerKey && headerKey.length >= 8 && headerKey.length <= 160
      ? headerKey
      : undefined;

  try {
    const result = await submitPublicEnquiry(
      resolved.website.slug,
      {
        student_name: data.student_name,
        phone: data.phone,
        ...(data.email ? { email: data.email } : {}),
        ...(data.course_slug ? { course_slug: data.course_slug } : {}),
        ...(data.branch_ref ? { branch_ref: data.branch_ref } : {}),
        ...(data.message ? { message: data.message } : {}),
        consent: data.consent,
        attribution: sanitizedAttribution,
        ...(data.idempotency_key ? { idempotency_key: data.idempotency_key } : {}),
        ...(data.honeypot ? { honeypot: data.honeypot } : {}),
      },
      { idempotencyKey: safeHeaderKey }
    );

    return NextResponse.json(
      { data: result },
      { status: result.replayed ? 200 : 201, headers: SECURITY_HEADERS }
    );
  } catch (error) {
    if (error instanceof BackendApiError) {
      return mapBackendError(error);
    }
    return jsonError(
      503,
      "SERVICE_UNAVAILABLE",
      "We could not submit your enquiry right now. Please try again shortly."
    );
  }
}
