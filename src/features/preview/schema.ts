import { z } from "zod";
import { appearanceSchema } from "../../lib/branding.ts";
import {
  footerLayoutSchema,
  headerLayoutSchema,
  socialPlatformSchema,
  websiteSlugSchema,
} from "../website/schema.ts";
import type { DraftPreviewPayload } from "./types.ts";

const validationIssueSchema = z.object({
  code: z.string(),
  path: z.string(),
  message: z.string(),
});

const assetPreviewEntrySchema = z.object({
  url: z.string().min(1),
  expires_in_seconds: z.number().int().positive(),
});

const pageIdEnum = z.enum([
  "home",
  "about",
  "courses",
  "faculty",
  "achievements",
  "contact",
]);

const allPageTypeEnum = z.enum([
  "home",
  "about",
  "courses",
  "course_details",
  "faculty",
  "achievements",
  "contact",
]);

/**
 * Matches studentconnect-backend `GET /v1/institutes/:instituteId/website/preview`
 * (`website-publication.routes.ts:56-66` and `website-publication.schema.ts`).
 */
export const draftPreviewResponseSchema: z.ZodType<DraftPreviewPayload> =
  z.object({
    website: z.object({
      id: z.string().uuid(),
      slug: websiteSlugSchema,
      status: z.string(),
    }),
    draft_revision: z.number().int().nonnegative(),
    snapshot: z.object({
      schema_version: z.number().int(),
      snapshot_schema_version: z.number().int(),
      draft_revision: z.number().int().nonnegative(),
      template: z.string().trim().min(1).max(64),
      website_identity: z.object({
        id: z.string().uuid(),
        slug: websiteSlugSchema,
        display_name: z.string().max(180),
      }),
      branding: z.object({
        display_name: z.string().min(1).max(180),
        logo_asset_id: z.string().uuid().nullable(),
        favicon_asset_id: z.string().uuid().nullable(),
      }),
      appearance: appearanceSchema,
      header: z.object({
        layout: headerLayoutSchema,
        show_branding: z.boolean(),
        show_enquiry_cta: z.boolean(),
        enquiry_cta_label: z.string().min(1).max(180),
        show_public_contact: z.boolean(),
        show_student_portal_link: z.boolean(),
      }),
      effective_navigation: z.array(
        z.object({
          page: pageIdEnum,
          label: z.string().max(180),
          visible: z.boolean(),
        })
      ),
      pages: z.array(
        z.object({
          type: allPageTypeEnum,
          enabled: z.boolean(),
          sections: z.array(z.record(z.string(), z.unknown())),
        })
      ),
      footer: z.object({
        layout: footerLayoutSchema,
        institute_description: z.string().max(2000),
        show_quick_links: z.boolean(),
        show_contact: z.boolean(),
        show_social_links: z.boolean(),
        copyright_text: z.string().max(180),
        privacy_link_enabled: z.boolean(),
      }),
      contact: z.object({
        phone: z.string().nullable(),
        email: z.string().nullable(),
        address: z.string().nullable(),
        city: z.string().nullable(),
        state: z.string().nullable(),
        postal_code: z.string().nullable(),
        country_code: z.string(),
        whatsapp_number: z.string().nullable(),
        whatsapp_message: z.string().max(500),
        social_links: z.array(
          z.object({
            platform: socialPlatformSchema,
            url: z.string(),
          })
        ),
      }),
      lead_generation: z.object({
        enabled: z.boolean(),
        success_message: z.string().max(300),
        floating_whatsapp_enabled: z.boolean(),
        mobile_call_enabled: z.boolean(),
        email_enabled: z.boolean(),
      }),
      privacy: z.object({
        policy_mode: z.string(),
        sections: z.array(
          z.object({
            heading: z.string(),
            body: z.string(),
          })
        ),
      }),
      seo: z.object({
        indexing_enabled: z.boolean(),
        default_title: z.string().nullable(),
        default_description: z.string().nullable(),
        social_image_asset_id: z.string().uuid().nullable(),
        google_verification: z.string().nullable(),
        pages: z.record(z.string(), z.unknown()),
      }),
      content: z.object({
        courses: z.array(
          z.object({
            id: z.string().uuid(),
            slug: z.string().min(1),
            name: z.string(),
            duration_value: z.number().nullable(),
            duration_unit: z.string().nullable(),
            short_description: z.string(),
            description: z.string(),
            eligibility: z.string(),
            highlights: z.array(z.unknown()),
            price_display_mode: z.enum(["hidden", "starting_from", "fixed"]),
            display_price: z.number().nullable(),
            seo: z.record(z.string(), z.unknown()),
            available_branch_ids: z.array(z.string().uuid()),
            cover_asset_id: z.string().uuid().nullable(),
            display_order: z.number().int().nonnegative().optional(),
          })
        ),
        faculty: z.array(
          z.object({
            id: z.string().uuid(),
            display_name: z.string(),
            designation: z.string(),
            qualification: z.string(),
            experience_years: z.number().nullable(),
            specializations: z.array(z.string()),
            biography: z.string(),
            photo_asset_id: z.string().uuid().nullable(),
            display_order: z.number().int().nonnegative(),
          })
        ),
        branches: z.array(
          z.object({
            id: z.string().uuid(),
            code: z.string(),
            name: z.string(),
            address: z.string(),
            city: z.string(),
            state: z.string(),
            postal_code: z.string(),
            description: z.string(),
            public_phone: z.string().nullable(),
            public_email: z.string().nullable(),
            whatsapp_number: z.string().nullable(),
            opening_hours: z.record(z.string(), z.unknown()),
            maps_url: z.string().nullable(),
            cover_asset_id: z.string().uuid().nullable(),
            display_order: z.number().int().nonnegative(),
          })
        ),
        achievements: z.array(
          z.object({
            id: z.string().uuid(),
            source_type: z.enum(["internal", "external"]),
            category: z.string(),
            title: z.string(),
            achievement_source: z.string().nullable(),
            description: z.string().nullable(),
            year: z.number().int().nullable(),
            marketing_description: z.string().nullable(),
          })
        ),
        testimonials: z.array(
          z.object({
            id: z.string().uuid(),
            author_name: z.string(),
            author_type: z.enum(["student", "parent"]),
            text: z.string(),
            course_or_designation: z.string().nullable(),
            rating: z.number().int().min(1).max(5).nullable(),
            photo_asset_id: z.null(),
            is_visible: z.literal(true),
            display_order: z.number().int().nonnegative(),
          })
        ),
      }),
      asset_references: z.array(
        z.object({
          id: z.string().uuid(),
          usage: z.string(),
          asset_type: z.string(),
          alt_text: z.string(),
        })
      ),
    }),
    validation: z.object({
      can_publish: z.boolean(),
      errors: z.array(validationIssueSchema),
      warnings: z.array(validationIssueSchema),
      suppressed: z.array(validationIssueSchema),
    }),
    effective_availability: z.object({
      available: z.boolean(),
      reason: z.string().nullable(),
    }),
    asset_previews: z.record(z.string(), assetPreviewEntrySchema),
  });
