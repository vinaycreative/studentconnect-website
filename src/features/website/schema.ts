import { z } from "zod";
import { appearanceSchema } from "../../lib/branding.ts";
import { isValidNormalizedHostname } from "./hostname.ts";

/**
 * Matches studentconnect-backend websiteSlugSchema
 * (studentconnect-backend/src/modules/websites/website-domains.service.ts).
 */
export const websiteSlugSchema = z
  .string()
  .regex(/^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$/, "Invalid website slug");

export const normalizedHostnameSchema = z
  .string()
  .refine(isValidNormalizedHostname, "Invalid normalized hostname");

/**
 * Exact public response data contract for GET /v1/public/websites/resolve?hostname=...
 * Verified against docs/api/public-websites.md and studentconnect-backend@963747d.
 */
export const resolveWebsiteResponseSchema = z.object({
  slug: websiteSlugSchema,
  requested_hostname: normalizedHostnameSchema,
  primary_hostname: normalizedHostnameSchema,
  redirect_required: z.boolean(),
});

export type ResolveWebsiteResponse = z.infer<typeof resolveWebsiteResponseSchema>;

export const headerLayoutSchema = z.enum(["standard", "centered", "compact"]);
export const footerLayoutSchema = z.enum(["standard", "columns", "minimal"]);
export const socialPlatformSchema = z.enum([
  "facebook",
  "instagram",
  "youtube",
  "linkedin",
]);

/**
 * Exact public response data contract for GET /v1/public/websites/:slug
 * Verified against studentconnect-backend/src/modules/websites/public-website.service.ts.
 *
 * `template` is intentionally validated as a non-empty string so unsupported
 * template IDs are rejected explicitly by the template registry rather than
 * being misclassified as malformed JSON.
 */
export const publicWebsiteConfigSchema = z.object({
  slug: websiteSlugSchema,
  content_revision: z.number().int().min(0),
  template: z.string().trim().min(1).max(64),
  branding: z.object({
    display_name: z.string().trim().min(1).max(180),
    logo_url: z.string().nullable(),
    logo_alt_text: z.string().nullable(),
    favicon_url: z.string().nullable(),
    favicon_alt_text: z.string().nullable(),
  }),
  appearance: appearanceSchema,
  header: z.object({
    layout: headerLayoutSchema,
    show_branding: z.boolean(),
    show_enquiry_cta: z.boolean(),
    enquiry_cta_label: z.string().trim().min(1).max(180),
    show_public_contact: z.boolean(),
    show_student_portal_link: z.boolean(),
  }),
  navigation: z.array(
    z.object({
      page: z.string().trim().min(1).max(64),
      label: z.string().trim().min(1).max(180),
      visible: z.boolean(),
    })
  ),
  footer: z.object({
    layout: footerLayoutSchema,
    institute_description: z.string().max(2000),
    show_quick_links: z.boolean(),
    show_contact: z.boolean(),
    show_social_links: z.boolean(),
    copyright_text: z.string().trim().max(180),
    privacy_link_enabled: z.boolean(),
  }),
  contact: z.object({
    phone: z.string().nullable(),
    email: z.string().nullable(),
    address: z.string().nullable(),
    city: z.string().nullable(),
    state: z.string().nullable(),
    postal_code: z.string().nullable(),
    country_code: z.string().max(10),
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
    policy_mode: z.string().trim().min(1).max(64),
    sections: z.array(
      z.object({
        heading: z.string().trim().min(1).max(180),
        body: z.string().trim().min(1).max(3000),
      })
    ),
  }),
  seo: z.object({
    title: z.string(),
    description: z.string().nullable(),
    social_image_url: z.string().nullable(),
    indexing_enabled: z.boolean(),
    robots: z.string(),
    google_verification: z.string().nullable(),
  }),
  effective_primary_hostname: normalizedHostnameSchema,
  effective_primary_url: z.string().url(),
});
