import Link from "next/link";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";
import { Section } from "@/components/common/section";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AdmissionEnquiryForm } from "@/features/enquiries/components/admission-enquiry-form";
import { prefixPreviewHref } from "@/features/preview/helpers";
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  PUBLIC_PAGE_ROUTES,
  type AdmissionEnquirySectionData,
} from "@/features/website";
import { cn } from "@/lib/utils";
import type { SectionRenderContext } from "./format-helpers";

export interface AdmissionEnquirySectionProps {
  section: AdmissionEnquirySectionData;
  context: SectionRenderContext;
  tone: "default" | "tinted";
}

/**
 * Renders the published admission enquiry call-to-action composition.
 * Prepared as a slot for the reusable enquiry form arriving in WEB-FE-06 —
 * intentionally does NOT render a fake working form or simulated submission state.
 */
export function AdmissionEnquirySection({
  section,
  context,
  tone,
}: AdmissionEnquirySectionProps) {
  const heading = section.heading?.trim() || "Admissions & Enquiries";
  const description = section.description?.trim() || null;
  const ctaLabel = section.cta_label.trim() || "Enquire now";
  const ctaHref = context.leadGenerationEnabled
    ? prefixPreviewHref(PUBLIC_PAGE_ROUTES.contact, context.basePath ?? "")
    : null;

  const phoneHref = context.mobileCallEnabled
    ? buildTelHref(context.contact.phone)
    : null;
  const phoneLabel = phoneHref ? context.contact.phone?.trim() ?? null : null;

  const emailHref = context.emailEnabled
    ? buildMailtoHref(context.contact.email)
    : null;
  const emailLabel = emailHref ? context.contact.email?.trim() ?? null : null;

  const whatsAppHref = context.whatsappEnabled
    ? buildWhatsAppHref(
        context.contact.whatsapp_number,
        context.contact.whatsapp_message
      )
    : null;

  const hasDirectContact = Boolean(phoneHref || emailHref || whatsAppHref);
  if (!ctaHref && !hasDirectContact) {
    return null;
  }

  const contactActions = hasDirectContact ? (
    <div className="flex flex-wrap items-center gap-2.5">
      {phoneHref && phoneLabel ? (
        context.previewMode ? (
          <span
            aria-disabled="true"
            title="Disabled in draft preview"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "min-h-[44px] cursor-not-allowed opacity-70"
            )}
          >
            <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
            {phoneLabel}
          </span>
        ) : (
          <a
            href={phoneHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "min-h-[44px]"
            )}
          >
            <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
            {phoneLabel}
          </a>
        )
      ) : null}
      {emailHref && emailLabel ? (
        context.previewMode ? (
          <span
            aria-disabled="true"
            title="Disabled in draft preview"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "min-h-[44px] cursor-not-allowed opacity-70"
            )}
          >
            <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
            {emailLabel}
          </span>
        ) : (
          <a
            href={emailHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "min-h-[44px]"
            )}
          >
            <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
            {emailLabel}
          </a>
        )
      ) : null}
      {whatsAppHref ? (
        context.previewMode ? (
          <span
            aria-disabled="true"
            title="Disabled in draft preview"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "min-h-[44px] cursor-not-allowed opacity-70"
            )}
          >
            <MessageCircle className="h-4 w-4 text-primary" aria-hidden="true" />
            WhatsApp
          </span>
        ) : (
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "default" }),
              "min-h-[44px]"
            )}
          >
            <MessageCircle className="h-4 w-4 text-primary" aria-hidden="true" />
            WhatsApp
          </a>
        )
      ) : null}
    </div>
  ) : null;

  if (section.presentation === "button") {
    return (
      <Section
        tone={tone}
        spacing="compact"
        data-section-type="admission_enquiry"
        data-section-layout={section.layout}
        data-enquiry-presentation="button"
      >
        <div
          className={cn(
            "flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between",
            section.layout === "centered" &&
              "sm:flex-col sm:text-center"
          )}
        >
          <div className="max-w-xl space-y-1.5">
            <h2 className="text-2xl font-[var(--heading-weight)] tracking-tight">
              {heading}
            </h2>
            {description ? (
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {description}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {ctaHref ? (
              <Link
                href={ctaHref}
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "min-h-[44px]"
                )}
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section
      tone={tone}
      data-section-type="admission_enquiry"
      data-section-layout={section.layout}
      data-enquiry-presentation={section.presentation}
    >
      <Card className="overflow-hidden border-primary/20">
        <CardContent
          className={cn(
            "grid gap-8 p-6 sm:p-8 md:p-10",
            section.presentation === "full" &&
              "grid-cols-1 items-start lg:grid-cols-12"
          )}
        >
          <div
            className={cn(
              "space-y-4",
              section.presentation === "full" && "lg:col-span-5",
              section.layout === "centered" &&
                section.presentation !== "full" &&
                "mx-auto max-w-2xl text-center"
            )}
          >
            <h2 className="text-2xl font-[var(--heading-weight)] tracking-tight md:text-3xl">
              {heading}
            </h2>
            {description ? (
              <p className="text-base leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
            <div
              className={cn(
                "flex flex-wrap items-center gap-3 pt-1",
                section.layout === "centered" &&
                  section.presentation !== "full" &&
                  "justify-center"
              )}
            >
              {ctaHref && section.presentation !== "full" ? (
                <Link
                  href={ctaHref}
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "min-h-[44px]"
                  )}
                >
                  {ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
              {section.presentation === "compact" ||
              section.presentation === "full"
                ? contactActions
                : null}
            </div>
          </div>

          {section.presentation === "full" ? (
            <div className="space-y-4 rounded-[var(--radius-card)] border border-border bg-background p-5 sm:p-6 lg:col-span-7">
              <AdmissionEnquiryForm
                displayName={context.displayName}
                enabled={context.leadGenerationEnabled}
                successMessage={context.successMessage}
                privacySections={context.privacySections}
                courses={context.enquiryCourses}
                branches={context.enquiryBranches}
                initialCourseSlug={context.initialCourseSlug}
                initialBranchRef={context.initialBranchRef}
                submitLabel={ctaLabel}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>
    </Section>
  );
}
