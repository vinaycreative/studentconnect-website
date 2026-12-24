import { z } from "zod";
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
