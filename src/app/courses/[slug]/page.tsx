import { notFound } from "next/navigation";
import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import {
  lookupPublicCourse,
  lookupPublicPage,
  PUBLIC_PAGE_ROUTES,
  resolvePublicWebsiteShell,
  WebsiteServiceError,
  type RouteSearchParams,
} from "@/features/website";
import {
  CourseDetailView,
  type CourseBranchSummary,
} from "@/templates/modern/views/course-detail-view";
import {
  isSupportedTemplate,
  WebsiteTemplateShell,
} from "@/templates/registry";

export const dynamic = "force-dynamic";

export default async function CourseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RouteSearchParams>;
}) {
  const { slug: courseSlug } = await params;
  const shell = await resolvePublicWebsiteShell({
    pathname: `${PUBLIC_PAGE_ROUTES.courses}/${encodeURIComponent(courseSlug)}`,
    searchParams: await searchParams,
  });

  if (shell.status !== "ready" || !isSupportedTemplate(shell.config.template)) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }

  const courseResult = await lookupPublicCourse(shell.config.slug, courseSlug);
  switch (courseResult.status) {
    case "not_found":
      notFound();
    case "unavailable":
      return <WebsiteStatusScreen variant="unavailable" />;
    case "service_error":
      throw new WebsiteServiceError(courseResult.errorCode);
    case "available": {
      const course = courseResult.course;
      let branches: CourseBranchSummary[] = [];

      // Opportunistically resolve friendly branch names from published contact
      // page branches without failing if the contact page is disabled.
      if (course.available_branch_codes.length > 0) {
        const contactPage = await lookupPublicPage(shell.config.slug, "contact");
        if (contactPage.status === "available") {
          const allowedCodes = new Set(course.available_branch_codes);
          const matched: CourseBranchSummary[] = [];
          for (const section of contactPage.data.sections) {
            if (section.type === "branches") {
              for (const branch of section.branches) {
                if (allowedCodes.has(branch.branch_ref)) {
                  matched.push({ name: branch.name, city: branch.city });
                }
              }
            }
          }
          branches = matched;
        }
      }

      return (
        <WebsiteTemplateShell config={shell.config} currentPage="courses">
          <CourseDetailView
            config={shell.config}
            course={course}
            branches={branches}
          />
        </WebsiteTemplateShell>
      );
    }
  }
}
