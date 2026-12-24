import { notFound } from "next/navigation";
import { Section } from "@/components/common/section";
import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdmissionEnquiryForm } from "@/features/enquiries/components/admission-enquiry-form";
import { loadEnquiryFormOptions } from "@/features/enquiries/load-options";
import {
  lookupPublicPage,
  PUBLIC_PAGE_ROUTES,
  resolvePublicWebsiteShell,
  WebsiteServiceError,
  type RouteSearchParams,
} from "@/features/website";
import { PageHeader } from "@/templates/modern/page-header";
import { SectionRenderer } from "@/templates/modern/sections";
import { ContactDetailsBand } from "@/templates/modern/views/contact-details-band";
import {
  isSupportedTemplate,
  WebsiteTemplateShell,
} from "@/templates/registry";

export const dynamic = "force-dynamic";

function firstParam(raw: string | string[] | undefined): string | null {
  if (typeof raw === "string" && raw.trim()) {
    return raw.trim();
  }
  if (Array.isArray(raw) && typeof raw[0] === "string" && raw[0].trim()) {
    return raw[0].trim();
  }
  return null;
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<RouteSearchParams>;
}) {
  const resolvedSearch = await searchParams;
  const shell = await resolvePublicWebsiteShell({
    pathname: PUBLIC_PAGE_ROUTES.contact,
    searchParams: resolvedSearch,
  });

  if (shell.status !== "ready" || !isSupportedTemplate(shell.config.template)) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }

  const pageResult = await lookupPublicPage(shell.config.slug, "contact");
  switch (pageResult.status) {
    case "not_found":
      notFound();
    case "unavailable":
      return <WebsiteStatusScreen variant="unavailable" />;
    case "service_error":
      throw new WebsiteServiceError(pageResult.errorCode);
    case "available": {
      const title = pageResult.data.title?.trim() || "Contact";
      const hasFullEnquirySection = pageResult.data.sections.some(
        (section) =>
          section.type === "admission_enquiry" && section.presentation === "full"
      );
      const enquiryOptions = await loadEnquiryFormOptions(shell.config.slug);
      const initialCourseSlug = firstParam(resolvedSearch.course);
      const initialBranchRef = firstParam(resolvedSearch.branch);

      return (
        <WebsiteTemplateShell config={shell.config} currentPage="contact">
          <PageHeader
            title={title}
            breadcrumbs={[
              { label: "Home", href: PUBLIC_PAGE_ROUTES.home },
              { label: title },
            ]}
          />
          <ContactDetailsBand config={shell.config} />

          {!hasFullEnquirySection && shell.config.lead_generation.enabled ? (
            <Section tone="tinted" id="enquiry-form">
              <div className="mx-auto max-w-3xl">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-2xl">
                      Send an admission enquiry
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <AdmissionEnquiryForm
                      displayName={shell.config.branding.display_name}
                      enabled={shell.config.lead_generation.enabled}
                      successMessage={shell.config.lead_generation.success_message}
                      privacySections={shell.config.privacy.sections}
                      courses={enquiryOptions.courses}
                      branches={enquiryOptions.branches}
                      initialCourseSlug={initialCourseSlug}
                      initialBranchRef={initialBranchRef}
                    />
                  </CardContent>
                </Card>
              </div>
            </Section>
          ) : null}

          {pageResult.data.sections.length > 0 ? (
            <SectionRenderer
              config={shell.config}
              sections={pageResult.data.sections}
              enquiryCourses={enquiryOptions.courses}
              enquiryBranches={enquiryOptions.branches}
              initialCourseSlug={initialCourseSlug}
              initialBranchRef={initialBranchRef}
            />
          ) : null}
        </WebsiteTemplateShell>
      );
    }
  }
}
