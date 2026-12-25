import { NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { buildBackendUrl } from "@/lib/http";
import {
  isValidAssetUuid,
  readTrustedRequestHost,
  resolveWebsiteByHostname,
} from "@/features/website";

export const dynamic = "force-dynamic";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const SECURITY_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
};

function notFoundAsset(): NextResponse {
  return new NextResponse(null, {
    status: 404,
    headers: SECURITY_HEADERS,
  });
}

/**
 * Same-origin streaming proxy for controlled public website assets.
 *
 * Security & revocation invariants:
 * - Resolves the tenant strictly from the trusted `Host` header (never from a caller-supplied slug).
 * - Never exposes BACKEND_API_BASE_URL, private storage paths, or signed URLs.
 * - Enforces `cache: 'no-store'` and `redirect: 'error'` on upstream requests.
 * - Streams only allow-listed image MIME types (`image/jpeg`, `image/png`, `image/webp`).
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ assetId: string }> }
): Promise<NextResponse> {
  const { assetId } = await context.params;
  if (!isValidAssetUuid(assetId)) {
    return notFoundAsset();
  }

  const parsedHost = readTrustedRequestHost(request.headers);
  if (!parsedHost) {
    return notFoundAsset();
  }

  const resolved = await resolveWebsiteByHostname(parsedHost.hostname);
  if (resolved.status !== "available") {
    return notFoundAsset();
  }

  let env;
  try {
    env = getServerEnv();
  } catch {
    return new NextResponse(null, { status: 503, headers: SECURITY_HEADERS });
  }

  const upstreamUrl = buildBackendUrl(
    env.BACKEND_API_BASE_URL,
    `/v1/public/websites/${encodeURIComponent(resolved.website.slug)}/assets/${assetId.toLowerCase()}`
  );

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, {
      method: "GET",
      headers: { Accept: "image/jpeg,image/png,image/webp" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(env.BACKEND_API_TIMEOUT_MS),
    });
  } catch {
    return new NextResponse(null, { status: 502, headers: SECURITY_HEADERS });
  }

  if (upstream.status === 404 || upstream.status === 400) {
    return notFoundAsset();
  }

  if (upstream.status === 429) {
    return new NextResponse(null, { status: 429, headers: SECURITY_HEADERS });
  }

  if (!upstream.ok || !upstream.body) {
    return new NextResponse(null, { status: 502, headers: SECURITY_HEADERS });
  }

  const rawContentType = upstream.headers.get("content-type") ?? "";
  const contentType = rawContentType.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
    return notFoundAsset();
  }

  const responseHeaders = new Headers({
    ...SECURITY_HEADERS,
    "Content-Type": contentType,
    "Content-Disposition": "inline",
  });

  const contentLength = upstream.headers.get("content-length");
  if (contentLength && /^\d+$/.test(contentLength)) {
    responseHeaders.set("Content-Length", contentLength);
  }

  return new NextResponse(upstream.body, {
    status: 200,
    headers: responseHeaders,
  });
}
