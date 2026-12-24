import { notFound } from "next/navigation";
import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import {
  lookupPublicCourses,
  lookupPublicPage,
  PUBLIC_PAGE_ROUTES,
  resolvePublicWebsiteShell,
  WebsiteServiceError,
  type RouteSearchParams,
} from "@/features/website";
import { PageHeader } from "@/templates/modern/page-header";
import { SectionRenderer } from "@/templates/modern/sections";
import { CourseCatalogView } from "@/templates/modern/views/course-catalog-view";
import {
  isSupportedTemplate,
  WebsiteTemplateShell,
} from "@/templates/registry";

export const dynamic = "force-dynamic";

const CATALOG_PAGE_SIZE = 12;

function parseOffset(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !/^\d{1,6}$/.test(value)) {
    return 0;
  }
  const numeric = Number(value);
  return Number.isInteger(numeric) && numeric >= 0 && numeric <= 100_000
    ? numeric
    : 0;
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<RouteSearchParams>;
}) {
  const resolvedSearch = await searchParams;
  const shell = await resolvePublicWebsiteShell({
    pathname: PUBLIC_PAGE_ROUTES.courses,
    searchParams: resolvedSearch,
  });

  if (shell.status !== "ready" || !isSupportedTemplate(shell.config.template)) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }

  const offset = parseOffset(resolvedSearch.offset);
  const [pageResult, catalogResult] = await Promise.all([
    lookupPublicPage(shell.config.slug, "courses"),
    lookupPublicCourses(shell.config.slug, CATALOG_PAGE_SIZE, offset),
  ]);

  if (pageResult.status === "not_found" || catalogResult.status === "not_found") {
    notFound();
  }
  if (
    pageResult.status === "unavailable" ||
    catalogResult.status === "unavailable"
  ) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }
  if (pageResult.status === "service_error") {
    throw new WebsiteServiceError(pageResult.errorCode);
  }
  if (catalogResult.status === "service_error") {
    throw new WebsiteServiceError(catalogResult.errorCode);
  }

  const title = pageResult.data.title?.trim() || "Courses";

  return (
    <WebsiteTemplateShell config={shell.config} currentPage="courses">
      <PageHeader
        title={title}
        breadcrumbs={[
          { label: "Home", href: PUBLIC_PAGE_ROUTES.home },
          { label: title },
        ]}
      />
      <CourseCatalogView config={shell.config} catalog={catalogResult.data} />
      {pageResult.data.sections.length > 0 ? (
        <SectionRenderer
          config={shell.config}
          sections={pageResult.data.sections.filter(
            (section) => section.type !== "featured_courses"
          )}
        />
      ) : null}
    </WebsiteTemplateShell>
  );
}
