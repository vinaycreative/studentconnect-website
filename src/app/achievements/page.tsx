import { notFound } from "next/navigation";
import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import {
  lookupPublicPage,
  PUBLIC_PAGE_ROUTES,
  resolvePublicWebsiteShell,
  WebsiteServiceError,
  type RouteSearchParams,
} from "@/features/website";
import { PageHeader } from "@/templates/modern/page-header";
import { SectionRenderer } from "@/templates/modern/sections";
import {
  isSupportedTemplate,
  WebsiteTemplateShell,
} from "@/templates/registry";

export const dynamic = "force-dynamic";

export default async function AchievementsPage({
  searchParams,
}: {
  searchParams: Promise<RouteSearchParams>;
}) {
  const shell = await resolvePublicWebsiteShell({
    pathname: PUBLIC_PAGE_ROUTES.achievements,
    searchParams: await searchParams,
  });

  if (shell.status !== "ready" || !isSupportedTemplate(shell.config.template)) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }

  const pageResult = await lookupPublicPage(shell.config.slug, "achievements");
  switch (pageResult.status) {
    case "not_found":
      notFound();
    case "unavailable":
      return <WebsiteStatusScreen variant="unavailable" />;
    case "service_error":
      throw new WebsiteServiceError(pageResult.errorCode);
    case "available": {
      const title = pageResult.data.title?.trim() || "Achievements";
      return (
        <WebsiteTemplateShell config={shell.config} currentPage="achievements">
          <PageHeader
            title={title}
            breadcrumbs={[
              { label: "Home", href: PUBLIC_PAGE_ROUTES.home },
              { label: title },
            ]}
          />
          <SectionRenderer
            config={shell.config}
            sections={pageResult.data.sections}
          />
        </WebsiteTemplateShell>
      );
    }
  }
}
