import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env";
import { buildBackendUrl } from "@/lib/http";
import { PREVIEW_COOKIE_NAME } from "@/features/preview/auth";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxAssetBytes = 10 * 1024 * 1024;

function denied(status = 404) {
  return new NextResponse(null, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Streams only backend-authorized draft assets; the preview credential stays server-side. */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ assetId: string }> }
) {
  const { assetId } = await context.params;
  if (!uuidPattern.test(assetId)) return denied();
  const credential = (await cookies()).get(PREVIEW_COOKIE_NAME)?.value;
  if (!credential || !/^[A-Za-z0-9_-]{40,80}$/.test(credential)) return denied(401);

  try {
    const env = getServerEnv();
    const url = buildBackendUrl(
      env.BACKEND_API_BASE_URL,
      `/v1/public/website-previews/assets/${encodeURIComponent(assetId)}`
    );
    const upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${credential}`, Accept: "image/jpeg, image/png, image/webp" },
      cache: "no-store",
      signal: AbortSignal.timeout(env.BACKEND_API_TIMEOUT_MS),
    });
    if (!upstream.ok || !upstream.body) return denied(upstream.status === 401 ? 401 : 404);
    const contentType = (upstream.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase();
    const length = Number(upstream.headers.get("content-length"));
    if (!contentType || !allowedTypes.has(contentType) || (Number.isFinite(length) && length > maxAssetBytes)) {
      await upstream.body.cancel();
      return denied();
    }
    const bytes = await upstream.arrayBuffer();
    if (bytes.byteLength > maxAssetBytes) return denied();
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": "inline",
        "Cache-Control": "private, no-store, max-age=0",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return denied(503);
  }
}
