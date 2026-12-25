import { Mail, MessageCircle, Phone } from "lucide-react";
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  type PublicWebsiteConfig,
} from "@/features/website";

export interface FloatingContactActionsProps {
  config: PublicWebsiteConfig;
  previewMode?: boolean;
}

/**
 * Renders configured floating WhatsApp button (`sm+`) and safe-area mobile
 * quick-action bar (`< sm`). Never includes form PII or creates CRM enquiries.
 * In draft preview mode, actions render visually inert with no external href.
 */
export function FloatingContactActions({
  config,
  previewMode = false,
}: FloatingContactActionsProps) {
  const phoneHref = config.lead_generation.mobile_call_enabled
    ? buildTelHref(config.contact.phone)
    : null;
  const emailHref = config.lead_generation.email_enabled
    ? buildMailtoHref(config.contact.email)
    : null;
  const whatsAppHref = config.lead_generation.floating_whatsapp_enabled
    ? buildWhatsAppHref(
        config.contact.whatsapp_number,
        config.contact.whatsapp_message
      )
    : null;

  const hasMobileActions = Boolean(phoneHref || emailHref || whatsAppHref);
  if (!hasMobileActions) {
    return null;
  }

  return (
    <>
      {/* Desktop/tablet floating WhatsApp action */}
      {whatsAppHref ? (
        previewMode ? (
          <span
            aria-disabled="true"
            title="Disabled in draft preview"
            aria-label={`Chat with ${config.branding.display_name} on WhatsApp (disabled in draft preview)`}
            className="fixed right-5 bottom-5 z-40 hidden min-h-[48px] cursor-not-allowed items-center gap-2 rounded-full bg-primary/80 px-4 py-3 text-sm font-medium text-primary-foreground shadow-lg sm:inline-flex"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>WhatsApp</span>
          </span>
        ) : (
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat with ${config.branding.display_name} on WhatsApp`}
            className="fixed right-5 bottom-5 z-40 hidden min-h-[48px] items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-lg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:inline-flex motion-reduce:transition-none"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        )
      ) : null}

      {/* Mobile safe-area quick-action bar */}
      <nav
        aria-label="Quick contact actions"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around gap-2 border-t border-border bg-background/95 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-sm sm:hidden"
      >
        {phoneHref ? (
          previewMode ? (
            <span
              aria-disabled="true"
              title="Disabled in draft preview"
              className="inline-flex min-h-[44px] flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-3 text-xs font-medium text-muted-foreground"
            >
              <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Call</span>
            </span>
          ) : (
            <a
              href={phoneHref}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Call</span>
            </a>
          )
        ) : null}
        {emailHref ? (
          previewMode ? (
            <span
              aria-disabled="true"
              title="Disabled in draft preview"
              className="inline-flex min-h-[44px] flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-3 text-xs font-medium text-muted-foreground"
            >
              <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Email</span>
            </span>
          ) : (
            <a
              href={emailHref}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Email</span>
            </a>
          )
        ) : null}
        {whatsAppHref ? (
          previewMode ? (
            <span
              aria-disabled="true"
              title="Disabled in draft preview"
              className="inline-flex min-h-[44px] flex-1 cursor-not-allowed items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-primary/80 px-3 text-xs font-medium text-primary-foreground"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </span>
          ) : (
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-primary px-3 text-xs font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          )
        ) : null}
      </nav>
    </>
  );
}
