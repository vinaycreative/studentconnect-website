import { AttributionCapture } from "@/features/enquiries/components/attribution-capture";
import { PreviewModeProvider } from "@/features/preview/preview-context";
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
} from "@/features/website";
import { buildBrandStyle } from "@/lib/branding";
import { getFontClassName } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import type { WebsiteTemplateProps } from "../types";
import { FloatingContactActions } from "./floating-contact-actions";
import { ModernFooter } from "./modern-footer";
import { ModernHeader } from "./modern-header";

/**
 * Shared production shell for the approved `modern` template.
 * Scopes validated institute branding CSS variables, appearance option tokens,
 * and font family variables strictly to the resolved website subtree so
 * tenant-neutral error/404 screens remain unaffected.
 */
export function ModernWebsiteLayout({
  config,
  currentPage,
  previewMode = false,
  children,
}: WebsiteTemplateProps) {
  const { appearance, style } = buildBrandStyle(config.appearance);
  const hasMobileBar = Boolean(
    (config.lead_generation.mobile_call_enabled &&
      buildTelHref(config.contact.phone)) ||
      (config.lead_generation.email_enabled &&
        buildMailtoHref(config.contact.email)) ||
      (config.lead_generation.floating_whatsapp_enabled &&
        buildWhatsAppHref(
          config.contact.whatsapp_number,
          config.contact.whatsapp_message
        ))
  );

  return (
    <div
      className={cn(
        getFontClassName(appearance.font),
        "flex min-h-screen flex-col bg-background font-sans text-foreground",
        hasMobileBar && "pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:pb-0"
      )}
      style={style}
      data-font={appearance.font}
      data-appearance={appearance.option}
      data-template="modern"
      data-preview-mode={previewMode ? "true" : undefined}
    >
      <PreviewModeProvider enabled={previewMode} basePath="/preview">
        {previewMode ? (
          <div
            role="status"
            aria-live="polite"
            className="w-full border-b border-border bg-foreground px-4 py-2 text-center text-xs font-medium text-background"
          >
            Draft preview — submissions and external actions are disabled
          </div>
        ) : (
          <AttributionCapture />
        )}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[var(--radius-control)] focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          Skip to main content
        </a>

        <ModernHeader
          config={config}
          currentPage={currentPage}
          previewMode={previewMode}
        />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <ModernFooter config={config} previewMode={previewMode} />
        <FloatingContactActions config={config} previewMode={previewMode} />
      </PreviewModeProvider>
    </div>
  );
}
