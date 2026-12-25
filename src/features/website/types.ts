import type { WebsiteAppearance } from "../../lib/branding.ts";

export type PublicWebsiteAvailability =
  | "available"
  | "not_found"
  | "unavailable"
  | "service_error";

export type PublicPageId =
  | "home"
  | "about"
  | "courses"
  | "faculty"
  | "achievements"
  | "contact";

export type HeaderLayout = "standard" | "centered" | "compact";
export type FooterLayout = "standard" | "columns" | "minimal";
export type SocialPlatform = "facebook" | "instagram" | "youtube" | "linkedin";

export interface PublicNavigationItem {
  page: string;
  label: string;
  visible: boolean;
}

export interface SafeNavigationLink {
  page: PublicPageId;
  href: string;
  label: string;
}

export interface PublicSocialLink {
  platform: SocialPlatform;
  url: string;
}

export interface PublicPrivacySection {
  heading: string;
  body: string;
}

export interface PublicWebsiteConfig {
  slug: string;
  content_revision: number;
  template: string;
  branding: {
    display_name: string;
    logo_url: string | null;
    logo_alt_text: string | null;
    favicon_url: string | null;
    favicon_alt_text: string | null;
  };
  appearance: WebsiteAppearance;
  header: {
    layout: HeaderLayout;
    show_branding: boolean;
    show_enquiry_cta: boolean;
    enquiry_cta_label: string;
    show_public_contact: boolean;
    show_student_portal_link: boolean;
  };
  navigation: PublicNavigationItem[];
  footer: {
    layout: FooterLayout;
    institute_description: string;
    show_quick_links: boolean;
    show_contact: boolean;
    show_social_links: boolean;
    copyright_text: string;
    privacy_link_enabled: boolean;
  };
  contact: {
    phone: string | null;
    email: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    postal_code: string | null;
    country_code: string;
    whatsapp_number: string | null;
    whatsapp_message: string;
    social_links: PublicSocialLink[];
  };
  lead_generation: {
    enabled: boolean;
    success_message: string;
    floating_whatsapp_enabled: boolean;
    mobile_call_enabled: boolean;
    email_enabled: boolean;
  };
  privacy: {
    policy_mode: string;
    sections: PublicPrivacySection[];
  };
  seo: {
    title: string;
    description: string | null;
    social_image_url: string | null;
    indexing_enabled: boolean;
    robots: string;
    google_verification: string | null;
  };
  effective_primary_hostname: string;
  effective_primary_url: string;
}

export interface ResolvedWebsiteContext {
  slug: string;
  requestedHostname: string;
  primaryHostname: string;
  redirectRequired: boolean;
  availability: "available";
}

export type WebsiteLookupResult =
  | {
      status: "available";
      website: ResolvedWebsiteContext;
    }
  | {
      status: "not_found";
      requestedHostname: string | null;
    }
  | {
      status: "unavailable";
      requestedHostname: string | null;
    }
  | {
      status: "service_error";
      requestedHostname: string | null;
      errorCode: string;
    };

export type WebsiteConfigLookupResult =
  | {
      status: "available";
      config: PublicWebsiteConfig;
    }
  | {
      status: "not_found";
      slug: string;
    }
  | {
      status: "unavailable";
      slug: string;
    }
  | {
      status: "service_error";
      slug: string;
      errorCode: string;
    };

export type WebsiteRouteResolution =
  | {
      status: "available";
      website: ResolvedWebsiteContext;
    }
  | {
      status: "redirect";
      website: ResolvedWebsiteContext;
      destination: string;
    }
  | {
      status: "not_found";
      requestedHostname: string | null;
    }
  | {
      status: "unavailable";
      requestedHostname: string | null;
    }
  | {
      status: "service_error";
      requestedHostname: string | null;
      errorCode: string;
    };

export type PublicWebsiteShellResolution =
  | {
      status: "ready";
      website: ResolvedWebsiteContext;
      config: PublicWebsiteConfig;
    }
  | {
      status: "unavailable";
    }
  | {
      status: "unsupported_template";
      template: string;
    };

/**
 * Thrown strictly when upstream resolution or config fetch fails unexpectedly
 * (rate limit, 5xx, timeout, network outage, malformed payload, or mismatch).
 * The public message is intentionally generic so error boundaries never leak
 * internal operational details.
 */
export class WebsiteServiceError extends Error {
  readonly code: string;

  constructor(code: string) {
    super("Temporary service error");
    this.name = "WebsiteServiceError";
    this.code = code;
  }
}
