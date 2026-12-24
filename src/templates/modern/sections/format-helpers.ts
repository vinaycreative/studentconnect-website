import {
  Award,
  Building2,
  Clock,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import type {
  EnquiryBranchOption,
  EnquiryCourseOption,
} from "@/features/enquiries";
import { prefixPreviewHref } from "@/features/preview/helpers";
import type {
  HeroCtaAction,
  HighlightIconKey,
  PublicCourse,
  PublicOpeningHoursDay,
  PublicPrivacySection,
  PublicWebsiteConfig,
} from "@/features/website";
import { PUBLIC_PAGE_ROUTES } from "@/features/website";

export interface SectionRenderContext {
  slug: string;
  displayName: string;
  contact: PublicWebsiteConfig["contact"];
  leadGenerationEnabled: boolean;
  successMessage: string;
  privacySections: PublicPrivacySection[];
  mobileCallEnabled: boolean;
  emailEnabled: boolean;
  whatsappEnabled: boolean;
  hasAboutPage: boolean;
  hasCoursesPage: boolean;
  hasContactPage: boolean;
  enquiryCourses: readonly EnquiryCourseOption[];
  enquiryBranches: readonly EnquiryBranchOption[];
  initialCourseSlug?: string | null;
  initialBranchRef?: string | null;
  previewMode?: boolean;
  basePath?: string;
}

export function buildSectionContext(
  config: PublicWebsiteConfig,
  options: {
    enquiryCourses?: readonly EnquiryCourseOption[];
    enquiryBranches?: readonly EnquiryBranchOption[];
    initialCourseSlug?: string | null;
    initialBranchRef?: string | null;
    previewMode?: boolean;
    basePath?: string;
  } = {}
): SectionRenderContext {
  const navPages = new Set(
    config.navigation.filter((item) => item.visible).map((item) => item.page)
  );
  const previewMode = Boolean(options.previewMode);

  return {
    slug: config.slug,
    displayName: config.branding.display_name,
    contact: config.contact,
    leadGenerationEnabled: config.lead_generation.enabled,
    successMessage: config.lead_generation.success_message,
    privacySections: config.privacy.sections,
    mobileCallEnabled: config.lead_generation.mobile_call_enabled,
    emailEnabled: config.lead_generation.email_enabled,
    whatsappEnabled: config.lead_generation.floating_whatsapp_enabled,
    hasAboutPage: navPages.has("about"),
    hasCoursesPage: navPages.has("courses"),
    hasContactPage: navPages.has("contact"),
    enquiryCourses: options.enquiryCourses ?? [],
    enquiryBranches: options.enquiryBranches ?? [],
    initialCourseSlug: options.initialCourseSlug,
    initialBranchRef: options.initialBranchRef,
    previewMode,
    basePath: previewMode ? (options.basePath ?? "/preview") : "",
  };
}

export function resolveHeroCtaHref(
  action: HeroCtaAction | null,
  context: SectionRenderContext
): string | null {
  let raw: string | null = null;
  switch (action) {
    case "courses":
      raw = PUBLIC_PAGE_ROUTES.courses;
      break;
    case "enquiry":
      raw = context.leadGenerationEnabled ? PUBLIC_PAGE_ROUTES.contact : null;
      break;
    case "contact":
      raw = PUBLIC_PAGE_ROUTES.contact;
      break;
    default:
      raw = null;
  }
  return raw ? prefixPreviewHref(raw, context.basePath ?? "") : null;
}

export function formatCourseDuration(duration: PublicCourse["duration"]): string | null {
  if (duration.value === null || !Number.isFinite(duration.value) || duration.value <= 0) {
    return null;
  }
  const unit = duration.unit?.trim();
  if (!unit) {
    return `${duration.value}`;
  }
  return `${duration.value} ${unit}`;
}

export function formatCoursePrice(
  price: PublicCourse["price"],
  countryCode?: string
): string | null {
  if (price.mode === "hidden" || price.amount === null || !Number.isFinite(price.amount)) {
    return null;
  }

  const currency =
    countryCode === "IN" ? "INR" : countryCode === "GB" ? "GBP" : "USD";
  let formatted: string;
  try {
    formatted = new Intl.NumberFormat(countryCode === "IN" ? "en-IN" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: price.amount % 1 === 0 ? 0 : 2,
    }).format(price.amount);
  } catch {
    formatted = String(price.amount);
  }

  return price.mode === "starting_from" ? `From ${formatted}` : formatted;
}

const WEEKDAY_ORDER = [
  ["monday", "Mon"],
  ["tuesday", "Tue"],
  ["wednesday", "Wed"],
  ["thursday", "Thu"],
  ["friday", "Fri"],
  ["saturday", "Sat"],
  ["sunday", "Sun"],
] as const;

export function formatOpeningHours(
  openingHours: Record<string, PublicOpeningHoursDay>
): Array<{ day: string; value: string }> {
  const rows: Array<{ day: string; value: string }> = [];
  for (const [key, label] of WEEKDAY_ORDER) {
    const entry = openingHours[key];
    if (!entry) {
      continue;
    }
    if (entry.closed) {
      rows.push({ day: label, value: "Closed" });
    } else if (entry.open && entry.close) {
      rows.push({ day: label, value: `${entry.open} – ${entry.close}` });
    }
  }
  return rows;
}

export function getHighlightIcon(icon?: HighlightIconKey) {
  switch (icon) {
    case "experience":
      return Clock;
    case "students":
      return Users;
    case "awards":
      return Trophy;
    case "faculty":
      return Award;
    case "branches":
      return Building2;
    default:
      return Sparkles;
  }
}

export function getSectionTone(index: number): "default" | "tinted" {
  return index % 2 === 0 ? "default" : "tinted";
}
