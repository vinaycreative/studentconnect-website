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
    page: "about",
    pathname: PUBLIC_PAGE_ROUTES.about,
    fallbackTitle: "About",
  });
}

export default async function AboutPage({
  searchParams,
}: {
  searchParams: Promise<RouteSearchParams>;
}) {
  const shell = await resolvePublicWebsiteShell({
    pathname: PUBLIC_PAGE_ROUTES.about,
    searchParams: await searchParams,
  });

  if (shell.status !== "ready" || !isSupportedTemplate(shell.config.template)) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }

  const pageResult = await lookupPublicPage(shell.config.slug, "about");
  switch (pageResult.status) {
    case "not_found":
      notFound();
    case "unavailable":
      return <WebsiteStatusScreen variant="unavailable" />;
    case "service_error":
      throw new WebsiteServiceError(pageResult.errorCode);
    case "available": {
      const title = pageResult.data.title?.trim() || "About";
      const origin = buildCanonicalOrigin(shell.config.effective_primary_hostname);
      return (
        <WebsiteTemplateShell config={shell.config} currentPage="about">
          {origin ? (
            <JsonLd
              data={buildWebPageJsonLd({
                type: "AboutPage",
                name: pageResult.data.seo.title || title,
                description: pageResult.data.seo.description,
                canonicalUrl: `${origin}${PUBLIC_PAGE_ROUTES.about}`,
                siteName: shell.config.branding.display_name,
                siteUrl: `${origin}/`,
              })}
            />
          ) : null}
          <JsonLd
            data={buildBreadcrumbJsonLd(shell.config.effective_primary_hostname, [
              { name: "Home", path: PUBLIC_PAGE_ROUTES.home },
              { name: title, path: PUBLIC_PAGE_ROUTES.about },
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
