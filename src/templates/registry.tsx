import type { ReactNode } from "react";
import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import type { PublicPageId, PublicWebsiteConfig } from "@/features/website";
import { ModernWebsiteLayout } from "./modern";

/**
 * Approved backend-supported template identifiers.
 * Unknown identifiers fail safely to a neutral unavailable state instead of
 * silently rendering an unrelated template.
 */
export const SUPPORTED_TEMPLATES = ["modern"] as const;

export type SupportedTemplateId = (typeof SUPPORTED_TEMPLATES)[number];

export function isSupportedTemplate(
  templateId: string
): templateId is SupportedTemplateId {
  return (SUPPORTED_TEMPLATES as readonly string[]).includes(templateId);
}

export interface WebsiteTemplateShellProps {
  config: PublicWebsiteConfig;
  currentPage?: PublicPageId;
  previewMode?: boolean;
  children: ReactNode;
}

export function WebsiteTemplateShell({
  config,
  currentPage,
  previewMode = false,
  children,
}: WebsiteTemplateShellProps) {
  switch (config.template) {
    case "modern":
      return (
        <ModernWebsiteLayout
          config={config}
          currentPage={currentPage}
          previewMode={previewMode}
        >
          {children}
        </ModernWebsiteLayout>
      );
    default:
      return <WebsiteStatusScreen variant="unavailable" />;
  }
}
