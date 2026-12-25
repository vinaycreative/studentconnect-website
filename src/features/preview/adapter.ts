import type {
  PublicAchievement,
  PublicBranch,
  PublicCourse,
  PublicCourseCatalogPayload,
  PublicFaculty,
  PublicHighlightItem,
  PublicOpeningHoursDay,
  PublicPageId,
  PublicPagePayload,
  PublicPageSection,
  PublicTestimonial,
  PublicTextItem,
  PublicWebsiteConfig,
  SectionLayout,
} from "../website/index.ts";
import { validatePreviewAssetUrl } from "./helpers.ts";
import type { DraftPreviewPayload, DraftPreviewSnapshot } from "./types.ts";

const WEEKDAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

const KNOWN_LAYOUTS = new Set<SectionLayout>([
  "standard",
  "split",
  "centered",
  "cards",
  "minimal",
]);

function previewAssetUrl(
  payload: DraftPreviewPayload,
  assetId: string | null | undefined
): string | null {
  if (!assetId) {
    return null;
  }
  const isReferenced = payload.snapshot.asset_references.some(
    (item) => item.id === assetId
  );
  if (!isReferenced || payload.asset_url_template !== "/v1/public/website-previews/assets/{assetId}") {
    return null;
  }
  return validatePreviewAssetUrl(`/preview/assets/${assetId}`);
}

function previewAssetAlt(
  snapshot: DraftPreviewSnapshot,
  assetId: string | null | undefined
): string | null {
  if (!assetId) {
    return null;
  }
  return (
    snapshot.asset_references.find((item) => item.id === assetId)?.alt_text ?? ""
  );
}

function safeLayout(raw: unknown): SectionLayout {
  return typeof raw === "string" && KNOWN_LAYOUTS.has(raw as SectionLayout)
    ? (raw as SectionLayout)
    : "standard";
}

function safeString(raw: unknown): string | null {
  return typeof raw === "string" ? raw : null;
}

function safeTextItems(raw: unknown): PublicTextItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return [];
    }
    const row = item as Record<string, unknown>;
    if (typeof row.title !== "string" || typeof row.description !== "string") {
      return [];
    }
    return [{ title: row.title, description: row.description }];
  });
}

function safeHighlightItems(raw: unknown): PublicHighlightItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const allowedIcons = new Set([
    "experience",
    "students",
    "awards",
    "faculty",
    "branches",
    "custom",
  ]);
  return raw.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return [];
    }
    const row = item as Record<string, unknown>;
    if (typeof row.label !== "string" || typeof row.value !== "string") {
      return [];
    }
    const icon =
      typeof row.icon === "string" && allowedIcons.has(row.icon)
        ? (row.icon as PublicHighlightItem["icon"])
        : undefined;
    return [{ label: row.label, value: row.value, ...(icon ? { icon } : {}) }];
  });
}

function safeOpeningHours(
  raw: Record<string, unknown>
): Record<string, PublicOpeningHoursDay> {
  const result: Record<string, PublicOpeningHoursDay> = {};
  for (const day of WEEKDAYS) {
    const entry = raw[day];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      continue;
    }
    const row = entry as Record<string, unknown>;
    if (typeof row.closed !== "boolean") {
      continue;
    }
    result[day] = {
      closed: row.closed,
      open: typeof row.open === "string" ? row.open : null,
      close: typeof row.close === "string" ? row.close : null,
    };
  }
  return result;
}

function projectCourse(
  payload: DraftPreviewPayload,
  item: DraftPreviewSnapshot["content"]["courses"][number]
): PublicCourse {
  const branchCodeById = new Map(
    payload.snapshot.content.branches.map((branch) => [branch.id, branch.code])
  );
  const availableBranchCodes = item.available_branch_ids
    .map((id) => branchCodeById.get(id))
    .filter((code): code is string => Boolean(code));

  return {
    slug: item.slug,
    name: item.name,
    short_description: item.short_description,
    duration: {
      value: item.duration_value,
      unit: item.duration_unit,
    },
    description: item.description,
    eligibility: item.eligibility || null,
    highlights: safeTextItems(item.highlights),
    cover_image_url: previewAssetUrl(payload, item.cover_asset_id),
    cover_image_alt_text: previewAssetAlt(payload.snapshot, item.cover_asset_id),
    price: {
      mode: item.price_display_mode,
      amount: item.price_display_mode === "hidden" ? null : item.display_price,
    },
    available_branch_codes: availableBranchCodes,
    enquiry_reference: {
      course_slug: item.slug,
      branch_codes: availableBranchCodes,
    },
  };
}

function projectFaculty(
  payload: DraftPreviewPayload,
  item: DraftPreviewSnapshot["content"]["faculty"][number]
): PublicFaculty {
  return {
    display_name: item.display_name,
    designation: item.designation,
    qualification: item.qualification,
    experience_years: item.experience_years,
    specializations: item.specializations,
    biography: item.biography,
    photo_url: previewAssetUrl(payload, item.photo_asset_id),
    photo_alt_text: previewAssetAlt(payload.snapshot, item.photo_asset_id),
  };
}

function projectBranch(
  payload: DraftPreviewPayload,
  item: DraftPreviewSnapshot["content"]["branches"][number]
): PublicBranch {
  return {
    branch_ref: item.code,
    name: item.name,
    address: item.address,
    city: item.city,
    state: item.state,
    postal_code: item.postal_code,
    description: item.description,
    public_phone: item.public_phone,
    public_email: item.public_email,
    whatsapp_number: item.whatsapp_number,
    opening_hours: safeOpeningHours(item.opening_hours),
    maps_url: item.maps_url,
    cover_image_url: previewAssetUrl(payload, item.cover_asset_id),
    cover_image_alt_text: previewAssetAlt(payload.snapshot, item.cover_asset_id),
  };
}

function projectAchievement(
  item: DraftPreviewSnapshot["content"]["achievements"][number]
): PublicAchievement {
  return {
    category: item.category,
    title: item.title,
    achievement_source: item.achievement_source,
    description: item.description,
    year: item.year,
    marketing_description: item.marketing_description,
  };
}

function projectTestimonial(
  item: DraftPreviewSnapshot["content"]["testimonials"][number]
): PublicTestimonial {
  return {
    author_name: item.author_name,
    author_type: item.author_type,
    text: item.text,
    course_or_designation: item.course_or_designation,
    rating: item.rating,
    photo_url: null,
  };
}

/**
 * Pure adapter transforming an authenticated draft preview payload into the
 * exact `PublicWebsiteConfig` consumed by `WebsiteTemplateShell`.
 */
export function adaptDraftSnapshotToConfig(
  payload: DraftPreviewPayload
): PublicWebsiteConfig {
  const s = payload.snapshot;
  const enabledPages = new Set(
    s.pages.filter((page) => page.enabled).map((page) => page.type)
  );

  return {
    slug: payload.website.slug,
    content_revision: payload.draft_revision,
    template: s.template,
    branding: {
      display_name: s.branding.display_name,
      logo_url: previewAssetUrl(payload, s.branding.logo_asset_id),
      logo_alt_text: previewAssetAlt(s, s.branding.logo_asset_id),
      favicon_url: null,
      favicon_alt_text: null,
    },
    appearance: s.appearance,
    header: s.header,
    navigation: s.effective_navigation.filter(
      (item) => item.visible && enabledPages.has(item.page)
    ),
    footer: s.footer,
    contact: s.contact,
    lead_generation: s.lead_generation,
    privacy: s.privacy,
    seo: {
      title: s.seo.default_title?.trim() || s.branding.display_name,
      description: s.seo.default_description,
      social_image_url: null,
      indexing_enabled: false,
      robots: "noindex,nofollow,noarchive",
      google_verification: null,
    },
    effective_primary_hostname: "preview.invalid",
    effective_primary_url: "https://preview.invalid",
  };
}

/**
 * Pure adapter projecting a draft page (`home`, `about`, `courses`, `faculty`,
 * `achievements`, `contact`) into the exact `PublicPagePayload` consumed by
 * `SectionRenderer`. Returns `null` if the page is disabled in draft config.
 */
export function adaptDraftSnapshotToPage(
  payload: DraftPreviewPayload,
  pageType: PublicPageId
): PublicPagePayload | null {
  const s = payload.snapshot;
  const page = s.pages.find((item) => item.type === pageType && item.enabled);
  if (!page) {
    return null;
  }

  const courseById = new Map(s.content.courses.map((item) => [item.id, item]));
  const facultyById = new Map(s.content.faculty.map((item) => [item.id, item]));
  const branchById = new Map(s.content.branches.map((item) => [item.id, item]));
  const achievementById = new Map(
    s.content.achievements.map((item) => [item.id, item])
  );

  const sections: PublicPageSection[] = page.sections
    .filter((section) => section.enabled === true)
    .map((raw): PublicPageSection => {
      const type = typeof raw.type === "string" ? raw.type : "";
      const base = {
        layout: safeLayout(raw.layout),
        heading: safeString(raw.heading),
        description: safeString(raw.description),
      };

      switch (type) {
        case "hero": {
          const action =
            raw.cta_action === "contact" ||
            raw.cta_action === "courses" ||
            raw.cta_action === "enquiry"
              ? raw.cta_action
              : null;
          const imgId = safeString(raw.image_asset_id);
          return {
            type: "hero",
            ...base,
            cta_label: safeString(raw.cta_label),
            cta_action: action,
            image_url: previewAssetUrl(payload, imgId),
            image_alt_text: previewAssetAlt(s, imgId),
          };
        }
        case "institute_highlights":
          return {
            type: "institute_highlights",
            ...base,
            items: safeHighlightItems(raw.items),
          };
        case "about": {
          const imgId = safeString(raw.image_asset_id);
          return {
            type: "about",
            ...base,
            introduction: safeString(raw.introduction),
            vision: safeString(raw.vision),
            mission: safeString(raw.mission),
            teaching_approach: safeString(raw.teaching_approach),
            facilities: safeTextItems(raw.facilities),
            image_url: previewAssetUrl(payload, imgId),
            image_alt_text: previewAssetAlt(s, imgId),
          };
        }
        case "featured_courses": {
          const ids = Array.isArray(raw.course_ids) ? raw.course_ids : [];
          return {
            type: "featured_courses",
            ...base,
            courses: ids
              .map((id) => courseById.get(String(id)))
              .filter((item): item is NonNullable<typeof item> => Boolean(item))
              .map((item) => projectCourse(payload, item)),
          };
        }
        case "why_choose_us":
          return {
            type: "why_choose_us",
            ...base,
            items: safeTextItems(raw.items),
          };
        case "faculty_showcase": {
          const ids = Array.isArray(raw.faculty_ids) ? raw.faculty_ids : [];
          return {
            type: "faculty_showcase",
            ...base,
            faculty: ids
              .map((id) => facultyById.get(String(id)))
              .filter((item): item is NonNullable<typeof item> => Boolean(item))
              .map((item) => projectFaculty(payload, item)),
          };
        }
        case "achievements": {
          const ids = Array.isArray(raw.achievement_ids)
            ? raw.achievement_ids
            : [];
          return {
            type: "achievements",
            ...base,
            achievements: ids
              .map((id) => achievementById.get(String(id)))
              .filter((item): item is NonNullable<typeof item> => Boolean(item))
              .map(projectAchievement),
          };
        }
        case "testimonials": {
          const presentation =
            raw.presentation === "quotes" || raw.presentation === "carousel"
              ? raw.presentation
              : "cards";
          const visible = [...s.content.testimonials]
            .filter((item) => item.is_visible)
            .sort((a, b) => a.display_order - b.display_order)
            .map(projectTestimonial);
          return {
            type: "testimonials",
            ...base,
            presentation,
            testimonials: visible,
          };
        }
        case "branches": {
          const ids = Array.isArray(raw.branch_ids) ? raw.branch_ids : [];
          return {
            type: "branches",
            ...base,
            branches: ids
              .map((id) => branchById.get(String(id)))
              .filter((item): item is NonNullable<typeof item> => Boolean(item))
              .map((item) => projectBranch(payload, item)),
          };
        }
        case "admission_enquiry": {
          const presentation =
            raw.presentation === "compact" || raw.presentation === "full"
              ? raw.presentation
              : "button";
          return {
            type: "admission_enquiry",
            ...base,
            cta_label: safeString(raw.cta_label) ?? "Enquire now",
            presentation,
          };
        }
        default:
          return { type: "unsupported", rawType: type || "unknown" };
      }
    });

  const navLabel =
    s.effective_navigation.find((item) => item.page === pageType)?.label ??
    null;

  return {
    page: pageType,
    title: navLabel,
    seo: {
      title: navLabel || s.branding.display_name,
      description: null,
      canonical_url: "",
      social_image_url: null,
      indexing_enabled: false,
      robots: "noindex,nofollow,noarchive",
    },
    sections,
  };
}

export function adaptDraftCourseCatalog(
  payload: DraftPreviewPayload,
  options: { limit?: number; offset?: number } = {}
): PublicCourseCatalogPayload | null {
  const coursesEnabled = payload.snapshot.pages.some(
    (page) => page.type === "courses" && page.enabled
  );
  if (!coursesEnabled) {
    return null;
  }

  const limit = Math.min(50, Math.max(1, Math.trunc(options.limit ?? 12)));
  const offset = Math.max(0, Math.trunc(options.offset ?? 0));
  const sorted = payload.snapshot.content.courses
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        (a.item.display_order ?? a.index) - (b.item.display_order ?? b.index) ||
        a.index - b.index
    )
    .map(({ item }) => projectCourse(payload, item));

  return {
    items: sorted.slice(offset, offset + limit),
    pagination: {
      limit,
      offset,
      total: sorted.length,
      has_more: offset + limit < sorted.length,
    },
  };
}

export function adaptDraftCourseDetail(
  payload: DraftPreviewPayload,
  courseSlug: string
): PublicCourse | null {
  const coursesEnabled = payload.snapshot.pages.some(
    (page) => page.type === "courses" && page.enabled
  );
  const detailsEnabled = payload.snapshot.pages.some(
    (page) => page.type === "course_details" && page.enabled
  );
  if (!coursesEnabled || !detailsEnabled) {
    return null;
  }

  const found = payload.snapshot.content.courses.find(
    (item) => item.slug === courseSlug
  );
  return found ? projectCourse(payload, found) : null;
}
