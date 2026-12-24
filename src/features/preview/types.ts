export interface PreviewAssetEntry {
  url: string;
  expires_in_seconds: number;
}

export interface PreviewValidationIssue {
  code: string;
  path: string;
  message: string;
}

export interface DraftPreviewWebsiteMeta {
  id: string;
  slug: string;
  status: string;
}

export interface DraftPreviewAvailability {
  available: boolean;
  reason: string | null;
}

export interface DraftPreviewValidation {
  can_publish: boolean;
  errors: PreviewValidationIssue[];
  warnings: PreviewValidationIssue[];
  suppressed: PreviewValidationIssue[];
}

export interface DraftPreviewSnapshot {
  schema_version: number;
  snapshot_schema_version: number;
  draft_revision: number;
  template: string;
  website_identity: {
    id: string;
    slug: string;
    display_name: string;
  };
  branding: {
    display_name: string;
    logo_asset_id: string | null;
    favicon_asset_id: string | null;
  };
  appearance: {
    primary_color: string;
    secondary_color: string;
    font: "modern-sans" | "classic-serif" | "geometric-sans";
    option: "clean" | "warm" | "bold";
  };
  header: {
    layout: "standard" | "centered" | "compact";
    show_branding: boolean;
    show_enquiry_cta: boolean;
    enquiry_cta_label: string;
    show_public_contact: boolean;
    show_student_portal_link: boolean;
  };
  effective_navigation: Array<{
    page: "home" | "about" | "courses" | "faculty" | "achievements" | "contact";
    label: string;
    visible: boolean;
  }>;
  pages: Array<{
    type:
      | "home"
      | "about"
      | "courses"
      | "course_details"
      | "faculty"
      | "achievements"
      | "contact";
    enabled: boolean;
    sections: Array<Record<string, unknown>>;
  }>;
  footer: {
    layout: "standard" | "columns" | "minimal";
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
    social_links: Array<{
      platform: "facebook" | "instagram" | "youtube" | "linkedin";
      url: string;
    }>;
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
    sections: Array<{ heading: string; body: string }>;
  };
  seo: {
    indexing_enabled: boolean;
    default_title: string | null;
    default_description: string | null;
    social_image_asset_id: string | null;
    google_verification: string | null;
    pages: Record<string, unknown>;
  };
  content: {
    courses: Array<{
      id: string;
      slug: string;
      name: string;
      duration_value: number | null;
      duration_unit: string | null;
      short_description: string;
      description: string;
      eligibility: string;
      highlights: unknown[];
      price_display_mode: "hidden" | "starting_from" | "fixed";
      display_price: number | null;
      seo: Record<string, unknown>;
      available_branch_ids: string[];
      cover_asset_id: string | null;
      display_order?: number;
    }>;
    faculty: Array<{
      id: string;
      display_name: string;
      designation: string;
      qualification: string;
      experience_years: number | null;
      specializations: string[];
      biography: string;
      photo_asset_id: string | null;
      display_order: number;
    }>;
    branches: Array<{
      id: string;
      code: string;
      name: string;
      address: string;
      city: string;
      state: string;
      postal_code: string;
      description: string;
      public_phone: string | null;
      public_email: string | null;
      whatsapp_number: string | null;
      opening_hours: Record<string, unknown>;
      maps_url: string | null;
      cover_asset_id: string | null;
      display_order: number;
    }>;
    achievements: Array<{
      id: string;
      source_type: "internal" | "external";
      category: string;
      title: string;
      achievement_source: string | null;
      description: string | null;
      year: number | null;
      marketing_description: string | null;
    }>;
    testimonials: Array<{
      id: string;
      author_name: string;
      author_type: "student" | "parent";
      text: string;
      course_or_designation: string | null;
      rating: number | null;
      photo_asset_id: null;
      is_visible: true;
      display_order: number;
    }>;
  };
  asset_references: Array<{
    id: string;
    usage: string;
    asset_type: string;
    alt_text: string;
  }>;
}

export interface DraftPreviewPayload {
  website: DraftPreviewWebsiteMeta;
  draft_revision: number;
  snapshot: DraftPreviewSnapshot;
  validation: DraftPreviewValidation;
  effective_availability: DraftPreviewAvailability;
  asset_previews: Record<string, PreviewAssetEntry>;
}

export type DraftPreviewLookupResult =
  | { status: "available"; data: DraftPreviewPayload }
  | { status: "unauthorized" }
  | { status: "forbidden" }
  | { status: "not_found" }
  | { status: "service_error"; errorCode: string };

export type PreviewAuthResult =
  | { status: "unconfigured" }
  | { status: "unauthorized" }
  | { status: "authorized"; instituteId: string; accessToken: string };
