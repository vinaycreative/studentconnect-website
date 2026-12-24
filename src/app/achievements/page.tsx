import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/common/json-ld";
import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import {
  buildBreadcrumbJsonLd,
  buildCanonicalOrigin,
  buildWebPageJsonLd,
  lookupPublicPage,
  PUBLIC_PAGE_ROUTES,
  resolvePublicWebsiteShell,
  WebsiteServiceError,
  type RouteSearchParams,
} from "@/features/website";
import { generateTenantPageMetadata } from "@/features/website/metadata";
import { PageHeader } from "@/templates/modern/page-header";
import { SectionRenderer } from "@/templates/modern/sections";
import {
  isSupportedTemplate,
  WebsiteTemplateShell,
} from "@/templates/registry";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return generateTenantPageMetadata({
    page: "achievements",
    pathname: PUBLIC_PAGE_ROUTES.achievements,
    fallbackTitle: "Achievements",
  });
}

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
      const origin = buildCanonicalOrigin(shell.config.effective_primary_hostname);
      return (
        <WebsiteTemplateShell config={shell.config} currentPage="achievements">
          {origin ? (
            <JsonLd
              data={buildWebPageJsonLd({
                type: "WebPage",
                name: pageResult.data.seo.title || title,
                description: pageResult.data.seo.description,
                canonicalUrl: `${origin}${PUBLIC_PAGE_ROUTES.achievements}`,
                siteName: shell.config.branding.display_name,
                siteUrl: `${origin}/`,
              })}
            />
          ) : null}
          <JsonLd
            data={buildBreadcrumbJsonLd(shell.config.effective_primary_hostname, [
              { name: "Home", path: PUBLIC_PAGE_ROUTES.home },
              { name: title, path: PUBLIC_PAGE_ROUTES.achievements },
            ])}
          />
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
