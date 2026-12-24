import { NextRequest, NextResponse } from "next/server";
import {
  buildRobotsTxt,
  fetchPublicWebsiteConfig,
  readTrustedRequestHost,
  resolveWebsiteByHostname,
} from "@/features/website";

export const dynamic = "force-dynamic";

const HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
};

/**
 * Dynamic tenant-scoped robots policy (`GET /robots.txt`).
 * Unknown/unavailable websites receive `Disallow: /` without any sitemap URL.
 * Published websites with indexing disabled keep `Allow: /` (so crawlers can
 * discover the `noindex` directive) and omit `Sitemap:`.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const parsedHost = readTrustedRequestHost(request.headers);
  if (!parsedHost) {
    return new NextResponse(buildRobotsTxt({ available: false }), {
      status: 200,
      headers: HEADERS,
    });
  }

  const resolved = await resolveWebsiteByHostname(parsedHost.hostname);
  if (resolved.status !== "available") {
    return new NextResponse(buildRobotsTxt({ available: false }), {
      status: 200,
      headers: HEADERS,
    });
  }

  const configResult = await fetchPublicWebsiteConfig(resolved.website.slug);
  if (configResult.status !== "available") {
    return new NextResponse(buildRobotsTxt({ available: false }), {
      status: 200,
      headers: HEADERS,
    });
  }

  const txt = buildRobotsTxt({
    available: true,
    indexingEnabled: configResult.config.seo.indexing_enabled,
    primaryHostname: configResult.config.effective_primary_hostname,
  });

  return new NextResponse(txt, { status: 200, headers: HEADERS });
}
