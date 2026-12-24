import { z } from "zod";
import type { PublicPagePayload, PublicPageSection } from "./page.types.ts";

export const sectionLayoutSchema = z.enum([
  "standard",
  "split",
  "centered",
  "cards",
  "minimal",
]);

export const publicPageSeoSchema = z.object({
  title: z.string(),
  description: z.string().nullable(),
  canonical_url: z.string(),
  social_image_url: z.string().nullable(),
  indexing_enabled: z.boolean(),
  robots: z.string(),
});

export const publicTextItemSchema = z.object({
  title: z.string(),
  description: z.string(),
});

export const publicHighlightItemSchema = z.object({
  label: z.string(),
  value: z.string(),
  icon: z
    .enum(["experience", "students", "awards", "faculty", "branches", "custom"])
    .optional(),
});

export const publicCourseSchema = z.object({
  slug: z.string().min(1),
  name: z.string(),
  short_description: z.string(),
  duration: z.object({
    value: z.number().nullable(),
    unit: z.string().nullable(),
  }),
  description: z.string(),
  eligibility: z.string().nullable(),
  highlights: z.array(publicTextItemSchema),
  cover_image_url: z.string().nullable(),
  cover_image_alt_text: z.string().nullable(),
  price: z.object({
    mode: z.enum(["hidden", "starting_from", "fixed"]),
    amount: z.number().nullable(),
  }),
  available_branch_codes: z.array(z.string()),
  enquiry_reference: z.object({
    course_slug: z.string(),
    branch_codes: z.array(z.string()),
  }),
  seo: publicPageSeoSchema.optional(),
});

export const publicFacultySchema = z.object({
  display_name: z.string(),
  designation: z.string(),
  qualification: z.string(),
  experience_years: z.number().nullable(),
  specializations: z.array(z.string()),
  biography: z.string(),
  photo_url: z.string().nullable(),
  photo_alt_text: z.string().nullable(),
});

export const publicAchievementSchema = z.object({
  category: z.string(),
  title: z.string(),
  achievement_source: z.string().nullable(),
  description: z.string().nullable(),
  year: z.number().int().nullable(),
  marketing_description: z.string().nullable(),
});

export const publicTestimonialSchema = z.object({
  author_name: z.string(),
  author_type: z.enum(["student", "parent"]),
  text: z.string(),
  course_or_designation: z.string().nullable(),
  rating: z.number().int().min(1).max(5).nullable(),
  photo_url: z.null(),
});

export const publicOpeningHoursDaySchema = z.object({
  closed: z.boolean(),
  open: z.string().nullable(),
  close: z.string().nullable(),
});

export const publicBranchSchema = z.object({
  branch_ref: z.string(),
  name: z.string(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  postal_code: z.string(),
  description: z.string(),
  public_phone: z.string().nullable(),
  public_email: z.string().nullable(),
  whatsapp_number: z.string().nullable(),
  opening_hours: z.record(z.string(), publicOpeningHoursDaySchema),
  maps_url: z.string().nullable(),
  cover_image_url: z.string().nullable(),
  cover_image_alt_text: z.string().nullable(),
});

const sectionBaseShape = {
  layout: sectionLayoutSchema,
  heading: z.string().nullable(),
  description: z.string().nullable(),
};

const knownSectionSchemas = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("hero"),
    ...sectionBaseShape,
    cta_label: z.string().nullable(),
    cta_action: z.enum(["contact", "courses", "enquiry"]).nullable(),
    image_url: z.string().nullable(),
    image_alt_text: z.string().nullable(),
  }),
  z.object({
    type: z.literal("institute_highlights"),
    ...sectionBaseShape,
    items: z.array(publicHighlightItemSchema),
  }),
  z.object({
    type: z.literal("about"),
    ...sectionBaseShape,
    introduction: z.string().nullable(),
    vision: z.string().nullable(),
    mission: z.string().nullable(),
    teaching_approach: z.string().nullable(),
    facilities: z.array(publicTextItemSchema),
    image_url: z.string().nullable(),
    image_alt_text: z.string().nullable(),
  }),
  z.object({
    type: z.literal("featured_courses"),
    ...sectionBaseShape,
    courses: z.array(publicCourseSchema),
  }),
  z.object({
    type: z.literal("why_choose_us"),
    ...sectionBaseShape,
    items: z.array(publicTextItemSchema),
  }),
  z.object({
    type: z.literal("faculty_showcase"),
    ...sectionBaseShape,
    faculty: z.array(publicFacultySchema),
  }),
  z.object({
    type: z.literal("achievements"),
    ...sectionBaseShape,
    achievements: z.array(publicAchievementSchema),
  }),
  z.object({
    type: z.literal("testimonials"),
    ...sectionBaseShape,
    presentation: z.enum(["cards", "quotes", "carousel"]),
    testimonials: z.array(publicTestimonialSchema),
  }),
  z.object({
    type: z.literal("branches"),
    ...sectionBaseShape,
    branches: z.array(publicBranchSchema),
  }),
  z.object({
    type: z.literal("admission_enquiry"),
    ...sectionBaseShape,
    cta_label: z.string(),
    presentation: z.enum(["button", "compact", "full"]),
  }),
]);

const KNOWN_SECTION_TYPES = new Set([
  "hero",
  "institute_highlights",
  "about",
  "featured_courses",
  "why_choose_us",
  "faculty_showcase",
  "achievements",
  "testimonials",
  "branches",
  "admission_enquiry",
]);

/**
 * Safely parses each section so unknown future backend section types degrade to
 * `{ type: "unsupported", rawType }` instead of crashing the entire page.
 */
const safeSectionSchema = z.unknown().transform((raw, ctx): PublicPageSection => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    ctx.addIssue({ code: "custom", message: "Section must be an object" });
    return z.NEVER;
  }

  const record = raw as Record<string, unknown>;
  if (typeof record.type !== "string" || !record.type.trim()) {
    ctx.addIssue({ code: "custom", message: "Section type is required" });
    return z.NEVER;
  }

  if (!KNOWN_SECTION_TYPES.has(record.type)) {
    return { type: "unsupported", rawType: record.type };
  }

  const parsed = knownSectionSchemas.safeParse(raw);
  if (!parsed.success) {
    ctx.addIssue({
      code: "custom",
      message: `Invalid section payload for type "${record.type}"`,
    });
    return z.NEVER;
  }

  return parsed.data;
});

/**
 * Exact public response data contract for GET /v1/public/websites/:slug/pages/:page
 * Verified against studentconnect-backend/src/modules/websites/public-website.service.ts.
 */
export const publicPagePayloadSchema: z.ZodType<PublicPagePayload> = z.object({
  page: z.string().min(1),
  title: z.string().nullable(),
  seo: publicPageSeoSchema,
  sections: z.array(safeSectionSchema),
});
