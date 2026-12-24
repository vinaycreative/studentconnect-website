import type { ComponentType, ReactNode } from "react";
import type { PublicPageId, PublicWebsiteConfig } from "@/features/website";

export interface WebsiteTemplateProps {
  config: PublicWebsiteConfig;
  currentPage?: PublicPageId;
  children: ReactNode;
}

export type WebsiteTemplateComponent = ComponentType<WebsiteTemplateProps>;
