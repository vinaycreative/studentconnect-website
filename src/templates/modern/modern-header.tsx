import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { Container } from "@/components/common/container";
import { buttonVariants } from "@/components/ui/button";
import { prefixPreviewHref } from "@/features/preview/helpers";
import {
  buildMailtoHref,
  buildTelHref,
  getEnquiryCtaHref,
  getVisibleNavigation,
  type PublicPageId,
  type PublicWebsiteConfig,
} from "@/features/website";
import { cn } from "@/lib/utils";
import { ModernBrandMark } from "./modern-brand-mark";
import { ModernMobileNav } from "./modern-mobile-nav";
import { ModernNavLinks } from "./modern-nav-links";

export interface ModernHeaderProps {
  config: PublicWebsiteConfig;
  currentPage?: PublicPageId;
  previewMode?: boolean;
}

/**
 * Production header for the `modern` website template.
 * Supports backend-configured `standard`, `centered`, and `compact` layouts.
 *
 * Note: `header.show_student_portal_link` is intentionally not rendered until
 * the public website API exposes a trusted Student Portal destination URL.
 */
export function ModernHeader({
  config,
  currentPage,
  previewMode = false,
}: ModernHeaderProps) {
  const layout = config.header.layout;
  const navItems = getVisibleNavigation(config.navigation);
  const rawEnquiryHref = getEnquiryCtaHref(config);
  const enquiryHref =
    rawEnquiryHref && previewMode
      ? prefixPreviewHref(rawEnquiryHref, "/preview")
      : rawEnquiryHref;
  const enquiryLabel = config.header.enquiry_cta_label;
  const homeHref = previewMode ? prefixPreviewHref("/", "/preview") : "/";

  const phoneHref =
    config.header.show_public_contact && config.lead_generation.mobile_call_enabled
      ? buildTelHref(config.contact.phone)
      : null;
  const phoneLabel = phoneHref ? config.contact.phone?.trim() ?? null : null;

  const emailHref =
    config.header.show_public_contact && config.lead_generation.email_enabled
      ? buildMailtoHref(config.contact.email)
      : null;
  const emailLabel = emailHref ? config.contact.email?.trim() ?? null : null;

  const hasHeaderContacts = Boolean(phoneHref || emailHref);
  const showMobileTrigger =
    navItems.length > 0 || Boolean(enquiryHref) || hasHeaderContacts;

  const brandingSlot = config.header.show_branding ? (
    <ModernBrandMark
      config={config}
      previewMode={previewMode}
      size={
        layout === "compact"
          ? "compact"
          : layout === "centered"
            ? "centered"
            : "default"
      }
    />
  ) : (
    <Link href={homeHref} className="sr-only">
      {config.branding.display_name}
    </Link>
  );

  const actionsSlot = (
    <div className="flex shrink-0 items-center gap-2">
      {hasHeaderContacts ? (
        <div className="hidden items-center gap-1 xl:flex">
          {phoneHref && phoneLabel ? (
            previewMode ? (
              <span
                aria-disabled="true"
                title="Disabled in draft preview"
                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium text-muted-foreground"
              >
                <Phone className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span className="whitespace-nowrap">{phoneLabel}</span>
              </span>
            ) : (
              <a
                href={phoneHref}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <Phone className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span className="whitespace-nowrap">{phoneLabel}</span>
              </a>
            )
          ) : null}
          {emailHref && emailLabel ? (
            previewMode ? (
              <span
                aria-disabled="true"
                title="Disabled in draft preview"
                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium text-muted-foreground"
              >
                <Mail className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span className="max-w-[180px] truncate">{emailLabel}</span>
              </span>
            ) : (
              <a
                href={emailHref}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <Mail className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span className="max-w-[180px] truncate">{emailLabel}</span>
              </a>
            )
          ) : null}
        </div>
      ) : null}

      {enquiryHref ? (
        <Link
          href={enquiryHref}
          className={cn(
            buttonVariants({
              variant: "default",
              size: layout === "compact" ? "sm" : "default",
            }),
            "hidden sm:inline-flex"
          )}
        >
          {enquiryLabel}
        </Link>
      ) : null}

      {showMobileTrigger ? (
        <div className="lg:hidden">
          <ModernMobileNav
            displayName={config.branding.display_name}
            items={navItems}
            initialPage={currentPage}
            enquiryHref={enquiryHref}
            enquiryLabel={enquiryLabel}
            phoneLabel={phoneLabel}
            phoneHref={phoneHref}
            emailLabel={emailLabel}
            emailHref={emailHref}
          />
        </div>
      ) : null}
    </div>
  );

  if (layout === "centered") {
    return (
      <header
        data-header-layout="centered"
        className="w-full border-b border-border bg-background"
      >
        <Container className="py-4 lg:py-5">
          <div className="flex items-center justify-between gap-4 lg:justify-center">
            <div className="min-w-0 lg:flex lg:justify-center">{brandingSlot}</div>
            <div className="lg:hidden">{actionsSlot}</div>
          </div>
        </Container>
        <div className="hidden border-t border-border/70 bg-surface-tinted lg:block">
          <Container className="flex items-center justify-between gap-6 py-2.5">
            <nav aria-label="Primary navigation" className="min-w-0">
              <ModernNavLinks
                items={navItems}
                initialPage={currentPage}
                compact
              />
            </nav>
            {actionsSlot}
          </Container>
        </div>
      </header>
    );
  }

  return (
    <header
      data-header-layout={layout}
      className="w-full border-b border-border bg-background"
    >
      <Container
        className={cn(
          "flex items-center justify-between gap-4",
          layout === "compact" ? "py-2.5" : "py-4"
        )}
      >
        <div
          className={cn(
            "flex min-w-0 items-center",
            layout === "compact" ? "gap-6" : "gap-8"
          )}
        >
          {brandingSlot}
          {layout === "compact" && navItems.length > 0 ? (
            <nav aria-label="Primary navigation" className="hidden min-w-0 lg:block">
              <ModernNavLinks
                items={navItems}
                initialPage={currentPage}
                compact
              />
            </nav>
          ) : null}
        </div>

        {layout === "standard" && navItems.length > 0 ? (
          <nav aria-label="Primary navigation" className="hidden min-w-0 lg:block">
            <ModernNavLinks items={navItems} initialPage={currentPage} />
          </nav>
        ) : null}

        {actionsSlot}
      </Container>
    </header>
  );
}
