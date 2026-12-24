import {
  adaptDraftCourseCatalog,
  adaptDraftCourseDetail,
  adaptDraftSnapshotToConfig,
  adaptDraftSnapshotToPage,
} from "@/features/preview/adapter";
import { fetchAuthenticatedDraftPreview } from "@/features/preview/api";
import { authorizePreviewRequest } from "@/features/preview/auth";
import type { PublicPageId } from "@/features/website";
import { ContactDetailsBand } from "@/templates/modern/views/contact-details-band";
import { CourseCatalogView } from "@/templates/modern/views/course-catalog-view";
import { CourseDetailView } from "@/templates/modern/views/course-detail-view";
import { PageHeader } from "@/templates/modern/page-header";
import { SectionRenderer } from "@/templates/modern/sections";
import { WebsiteTemplateShell } from "@/templates/registry";
import { PreviewStatusScreen } from "./preview-status-screen";

const ALLOWED_STATIC_PAGES = new Set<PublicPageId>([
  "about",
  "courses",
  "faculty",
  "achievements",
  "contact",
]);

const DEFAULT_PAGE_TITLES: Record<PublicPageId, string> = {
  home: "Home",
  about: "About",
  courses: "Courses",
  faculty: "Faculty",
  achievements: "Achievements",
  contact: "Contact",
};

export interface PreviewRouteViewProps {
  segments: string[];
}

/**
 * Shared server-rendered entry point for `/preview` and `/preview/[...slug]`.
 * Strictly fails closed when authorization is unconfigured, missing, expired,
 * or forbidden, and never falls back to published website content.
 */
export async function PreviewRouteView({ segments }: PreviewRouteViewProps) {
  const auth = await authorizePreviewRequest();
  if (auth.status !== "authorized") {
    return <PreviewStatusScreen variant={auth.status} />;
  }

  const previewResult = await fetchAuthenticatedDraftPreview({
    instituteId: auth.instituteId,
    accessToken: auth.accessToken,
  });

  if (previewResult.status !== "available") {
    return <PreviewStatusScreen variant={previewResult.status} />;
  }

  const config = adaptDraftSnapshotToConfig(previewResult.data);

  if (segments.length === 0) {
    const page = adaptDraftSnapshotToPage(previewResult.data, "home");
    if (!page) {
      return <PreviewStatusScreen variant="not_found" />;
    }
    return (
      <WebsiteTemplateShell config={config} currentPage="home" previewMode>
        <SectionRenderer
          config={config}
          sections={page.sections}
          promoteHeroHeading
          previewMode
        />
      </WebsiteTemplateShell>
    );
  }

  if (segments.length === 2 && segments[0] === "courses") {
    const course = adaptDraftCourseDetail(previewResult.data, segments[1]);
    if (!course) {
      return <PreviewStatusScreen variant="not_found" />;
    }
    const branches = previewResult.data.snapshot.content.branches
      .filter((branch) =>
        course.available_branch_codes.includes(branch.code)
      )
      .map((branch) => ({ name: branch.name, city: branch.city }));

    return (
      <WebsiteTemplateShell config={config} currentPage="courses" previewMode>
        <CourseDetailView
          config={config}
          course={course}
          branches={branches}
          previewMode
        />
      </WebsiteTemplateShell>
    );
  }

  if (segments.length === 1 && ALLOWED_STATIC_PAGES.has(segments[0] as PublicPageId)) {
    const pageId = segments[0] as PublicPageId;
    const page = adaptDraftSnapshotToPage(previewResult.data, pageId);
    if (!page) {
      return <PreviewStatusScreen variant="not_found" />;
    }

    const title = page.title?.trim() || DEFAULT_PAGE_TITLES[pageId];
    const hasHero = page.sections.some((section) => section.type === "hero");

    if (pageId === "courses") {
      const catalog = adaptDraftCourseCatalog(previewResult.data);
      if (!catalog) {
        return <PreviewStatusScreen variant="not_found" />;
      }
      return (
        <WebsiteTemplateShell config={config} currentPage="courses" previewMode>
          {!hasHero ? (
            <PageHeader
              title={title}
              breadcrumbs={[
                { label: "Home", href: "/" },
                { label: title },
              ]}
              previewMode
            />
          ) : null}
          {page.sections.length > 0 ? (
            <SectionRenderer
              config={config}
              sections={page.sections}
              promoteHeroHeading={hasHero}
              previewMode
            />
          ) : null}
          <CourseCatalogView config={config} catalog={catalog} previewMode />
        </WebsiteTemplateShell>
      );
    }

    return (
      <WebsiteTemplateShell config={config} currentPage={pageId} previewMode>
        {!hasHero ? (
          <PageHeader
            title={title}
            breadcrumbs={[
              { label: "Home", href: "/" },
              { label: title },
            ]}
            previewMode
          />
        ) : null}
        {pageId === "contact" ? (
          <ContactDetailsBand config={config} previewMode />
        ) : null}
        <SectionRenderer
          config={config}
          sections={page.sections}
          promoteHeroHeading={hasHero}
          previewMode
        />
      </WebsiteTemplateShell>
    );
  }

  return <PreviewStatusScreen variant="not_found" />;
}
