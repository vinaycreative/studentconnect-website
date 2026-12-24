import { buildBrandStyle } from "@/lib/branding";
import { getFontClassName } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import type { WebsiteTemplateProps } from "../types";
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
  children,
}: WebsiteTemplateProps) {
  const { appearance, style } = buildBrandStyle(config.appearance);

  return (
    <div
      className={cn(
        getFontClassName(appearance.font),
        "flex min-h-screen flex-col bg-background font-sans text-foreground"
      )}
      style={style}
      data-font={appearance.font}
      data-appearance={appearance.option}
      data-template="modern"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[var(--radius-control)] focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Skip to main content
      </a>

      <ModernHeader config={config} currentPage={currentPage} />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <ModernFooter config={config} />
    </div>
  );
}
