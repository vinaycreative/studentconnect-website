import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import { ResolvedWebsiteScreen } from "@/features/website/components/resolved-website-screen";
import {
  enforceWebsiteRouteResolution,
  type RouteSearchParams,
} from "@/features/website";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<RouteSearchParams>;
}) {
  const website = await enforceWebsiteRouteResolution({
    pathname: "/",
    searchParams: await searchParams,
  });

  if (!website) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }

  return <ResolvedWebsiteScreen website={website} />;
}
