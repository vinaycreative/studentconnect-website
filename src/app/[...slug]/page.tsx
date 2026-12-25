import { notFound } from "next/navigation";
import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import {
  enforceWebsiteRouteResolution,
  type RouteSearchParams,
} from "@/features/website";

export const dynamic = "force-dynamic";

/**
 * Fallback route ensuring secondary hostnames preserve valid paths and query
 * parameters during canonical redirects even before public inner pages exist
 * (WEB-FE-05). On an available primary hostname, unimplemented paths return 404.
 */
export default async function CatchAllWebsitePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<RouteSearchParams>;
}) {
  const { slug } = await params;
  const pathname = `/${slug.map((segment) => encodeURIComponent(segment)).join("/")}`;

  const website = await enforceWebsiteRouteResolution({
    pathname,
    searchParams: await searchParams,
  });

  if (!website) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }

  notFound();
}
