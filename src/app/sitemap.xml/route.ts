import { NextRequest, NextResponse } from "next/server";
import {
  buildXmlSitemap,
  fetchPublicSitemap,
  readTrustedRequestHost,
  resolveWebsiteByHostname,
} from "@/features/website";

export const dynamic = "force-dynamic";

const COMMON_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
};

/**
 * Dynamic tenant-scoped XML sitemap (`GET /sitemap.xml`).
 * Derives tenant strictly from trusted `Host` header, enforces `no-store`,
 * returns `404` for unknown/unavailable websites, and emits an empty `<urlset>`
 * when `indexing_enabled` is false.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const parsedHost = readTrustedRequestHost(request.headers);
  if (!parsedHost) {
    return new NextResponse(null, {
      status: 404,
      headers: { ...COMMON_HEADERS, "X-Robots-Tag": "noindex, nofollow" },
    });
  }

  const resolved = await resolveWebsiteByHostname(parsedHost.hostname);
  if (resolved.status !== "available") {
    return new NextResponse(null, {
      status: resolved.status === "service_error" ? 503 : 404,
      headers: { ...COMMON_HEADERS, "X-Robots-Tag": "noindex, nofollow" },
    });
  }

  const sitemapResult = await fetchPublicSitemap(resolved.website.slug);
  if (sitemapResult.status !== "available") {
    return new NextResponse(null, {
      status: sitemapResult.status === "service_error" ? 503 : 404,
      headers: { ...COMMON_HEADERS, "X-Robots-Tag": "noindex, nofollow" },
    });
  }

  const xml = buildXmlSitemap(sitemapResult.data);
  return new NextResponse(xml, {
    status: 200,
    headers: {
      ...COMMON_HEADERS,
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
