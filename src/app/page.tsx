import { notFound } from "next/navigation";
import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import { loadEnquiryFormOptions } from "@/features/enquiries/load-options";
import {
  lookupPublicPage,
  resolvePublicWebsiteShell,
  WebsiteServiceError,
  type RouteSearchParams,
} from "@/features/website";
import {
  isSupportedTemplate,
  WebsiteTemplateShell,
} from "@/templates/registry";
import { SectionRenderer } from "@/templates/modern/sections";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<RouteSearchParams>;
}) {
  const shell = await resolvePublicWebsiteShell({
    pathname: "/",
    searchParams: await searchParams,
  });

  if (shell.status !== "ready" || !isSupportedTemplate(shell.config.template)) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }

  const pageResult = await lookupPublicPage(shell.config.slug, "home");

  switch (pageResult.status) {
    case "not_found":
      notFound();
    case "unavailable":
      return <WebsiteStatusScreen variant="unavailable" />;
    case "service_error":
      throw new WebsiteServiceError(pageResult.errorCode);
    case "available": {
      const hasFullEnquirySection = pageResult.data.sections.some(
        (section) =>
          section.type === "admission_enquiry" && section.presentation === "full"
      );
      const enquiryOptions = hasFullEnquirySection
        ? await loadEnquiryFormOptions(shell.config.slug)
        : { courses: [], branches: [] };

      return (
        <WebsiteTemplateShell config={shell.config} currentPage="home">
          <SectionRenderer
            config={shell.config}
            sections={pageResult.data.sections}
            promoteHeroHeading
            enquiryCourses={enquiryOptions.courses}
            enquiryBranches={enquiryOptions.branches}
          />
        </WebsiteTemplateShell>
      );
    }
  }
}
