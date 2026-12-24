import { z } from "zod";
import { normalizedHostnameSchema } from "./schema.ts";

export interface PublicSitemapUrl {
  loc: string;
}

export interface PublicSitemapPayload {
  hostname: string;
  indexing_enabled: boolean;
  urls: PublicSitemapUrl[];
}

/**
 * Exact public response data contract for GET /v1/public/websites/:slug/sitemap
 * Verified against docs/api/public-websites.md and studentconnect-backend@963747d.
 */
export const publicSitemapSchema: z.ZodType<PublicSitemapPayload> = z.object({
  hostname: normalizedHostnameSchema,
  indexing_enabled: z.boolean(),
  urls: z.array(
    z.object({
      loc: z.string().min(1),
    })
  ),
});

export type PublicSitemapLookupResult =
  | {
      status: "available";
      data: PublicSitemapPayload;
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
