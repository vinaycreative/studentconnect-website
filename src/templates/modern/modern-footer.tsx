import Link from "next/link";
import {
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { Container } from "@/components/common/container";
import { Separator } from "@/components/ui/separator";
import { prefixPreviewHref } from "@/features/preview/helpers";
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  formatPublicAddress,
  getSafeSocialLinks,
  getVisibleNavigation,
  type PublicWebsiteConfig,
  type SocialPlatform,
} from "@/features/website";
import { cn } from "@/lib/utils";
import { ModernBrandMark } from "./modern-brand-mark";
import { PrivacyPolicyDialog } from "./privacy-policy-dialog";

export interface ModernFooterProps {
  config: PublicWebsiteConfig;
  previewMode?: boolean;
}

const SOCIAL_LABELS: Record<SocialPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  linkedin: "LinkedIn",
};

/**
 * Production footer for the `modern` website template.
 * Supports backend-configured `standard`, `columns`, and `minimal` layouts.
 * Renders only actual published, eligible, and validated fields — never fabricates data.
 */
export function ModernFooter({
  config,
  previewMode = false,
}: ModernFooterProps) {
  const layout = config.footer.layout;
  const description = config.footer.institute_description.trim();
  const quickLinks = (config.footer.show_quick_links
    ? getVisibleNavigation(config.navigation)
    : []
  ).map((item) => ({
    ...item,
    href: previewMode ? prefixPreviewHref(item.href, "/preview") : item.href,
  }));

  const phoneHref = config.footer.show_contact
    ? buildTelHref(config.contact.phone)
    : null;
  const phoneLabel = phoneHref ? config.contact.phone?.trim() ?? null : null;

  const emailHref = config.footer.show_contact
    ? buildMailtoHref(config.contact.email)
    : null;
  const emailLabel = emailHref ? config.contact.email?.trim() ?? null : null;

  const whatsAppHref = config.footer.show_contact
    ? buildWhatsAppHref(
        config.contact.whatsapp_number,
        config.contact.whatsapp_message
      )
    : null;

  const address = config.footer.show_contact
    ? formatPublicAddress(config.contact)
    : null;

  const hasContact = Boolean(phoneHref || emailHref || whatsAppHref || address);

  const socialLinks = config.footer.show_social_links
    ? getSafeSocialLinks(config.contact.social_links)
    : [];

  const showPrivacy =
    config.footer.privacy_link_enabled && config.privacy.sections.length > 0;

  const copyrightText =
    config.footer.copyright_text.trim() || config.branding.display_name;

  const contactBlock = hasContact ? (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold tracking-tight text-foreground">
        Contact
      </h2>
      <ul className="space-y-2.5 text-sm text-muted-foreground">
        {phoneHref && phoneLabel ? (
          <li>
            {previewMode ? (
              <span
                aria-disabled="true"
                title="Disabled in draft preview"
                className="inline-flex cursor-not-allowed items-start gap-2 rounded-sm"
              >
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{phoneLabel}</span>
              </span>
            ) : (
              <a
                href={phoneHref}
                className="inline-flex items-start gap-2 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{phoneLabel}</span>
              </a>
            )}
          </li>
        ) : null}
        {emailHref && emailLabel ? (
          <li>
            {previewMode ? (
              <span
                aria-disabled="true"
                title="Disabled in draft preview"
                className="inline-flex cursor-not-allowed items-start gap-2 break-all rounded-sm"
              >
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{emailLabel}</span>
              </span>
            ) : (
              <a
                href={emailHref}
                className="inline-flex items-start gap-2 break-all rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{emailLabel}</span>
              </a>
            )}
          </li>
        ) : null}
        {whatsAppHref ? (
          <li>
            {previewMode ? (
              <span
                aria-disabled="true"
                title="Disabled in draft preview"
                className="inline-flex cursor-not-allowed items-start gap-2 rounded-sm"
              >
                <MessageCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>WhatsApp</span>
              </span>
            ) : (
              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-2 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <MessageCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>WhatsApp</span>
              </a>
            )}
          </li>
        ) : null}
        {address ? (
          <li className="flex items-start gap-2">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>{address}</span>
          </li>
        ) : null}
      </ul>
    </div>
  ) : null;

  const quickLinksBlock =
    quickLinks.length > 0 ? (
      <nav aria-label="Footer quick links" className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Quick Links
        </h2>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {quickLinks.map((item) => (
            <li key={item.page}>
              <Link
                href={item.href}
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    ) : null;

  const socialBlock =
    socialLinks.length > 0 ? (
      <div className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Connect
        </h2>
        <ul className="flex flex-wrap gap-2">
          {socialLinks.map((link, index) => (
            <li key={`${link.platform}-${index}`}>
              {previewMode ? (
                <span
                  aria-disabled="true"
                  title="Disabled in draft preview"
                  className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground"
                >
                  <Globe className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {SOCIAL_LABELS[link.platform]}
                </span>
              ) : (
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                >
                  <Globe className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {SOCIAL_LABELS[link.platform]}
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  if (layout === "minimal") {
    return (
      <footer
        data-footer-layout="minimal"
        className="w-full border-t border-border bg-muted/60"
      >
        <Container className="flex flex-col gap-4 py-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <ModernBrandMark config={config} size="compact" previewMode={previewMode} />
            <p className="text-xs text-muted-foreground">{copyrightText}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {quickLinks.length > 0 ? (
              <nav aria-label="Footer quick links">
                <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  {quickLinks.map((item) => (
                    <li key={item.page}>
                      <Link
                        href={item.href}
                        className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            {socialLinks.length > 0 ? (
              <ul className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                {socialLinks.map((link, index) => (
                  <li key={`${link.platform}-${index}`}>
                    {previewMode ? (
                      <span
                        aria-disabled="true"
                        title="Disabled in draft preview"
                        className="cursor-not-allowed rounded-sm text-muted-foreground"
                      >
                        {SOCIAL_LABELS[link.platform]}
                      </span>
                    ) : (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                      >
                        {SOCIAL_LABELS[link.platform]}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}

            {showPrivacy ? (
              <PrivacyPolicyDialog
                displayName={config.branding.display_name}
                sections={config.privacy.sections}
              />
            ) : null}
          </div>
        </Container>
      </footer>
    );
  }

  return (
    <footer
      data-footer-layout={layout}
      className="w-full border-t border-border bg-muted/60"
    >
      <Container className="py-10 md:py-12">
        <div
          className={cn(
            "grid gap-8",
            layout === "columns"
              ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
              : "grid-cols-1 md:grid-cols-3"
          )}
        >
          <div className="space-y-3">
            <ModernBrandMark config={config} previewMode={previewMode} />
            {description ? (
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
            {layout === "standard" && socialLinks.length > 0 ? (
              <ul className="flex flex-wrap gap-2 pt-1">
                {socialLinks.map((link, index) => (
                  <li key={`${link.platform}-${index}`}>
                    {previewMode ? (
                      <span
                        aria-disabled="true"
                        title="Disabled in draft preview"
                        className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground"
                      >
                        <Globe className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        {SOCIAL_LABELS[link.platform]}
                      </span>
                    ) : (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                      >
                        <Globe className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        {SOCIAL_LABELS[link.platform]}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {quickLinksBlock}
          {contactBlock}
          {layout === "columns" ? socialBlock : null}
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{copyrightText}</p>
          {showPrivacy ? (
            <PrivacyPolicyDialog
              displayName={config.branding.display_name}
              sections={config.privacy.sections}
            />
          ) : null}
        </div>
      </Container>
    </footer>
  );
}
