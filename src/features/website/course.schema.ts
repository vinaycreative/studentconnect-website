import { z } from "zod";
import { publicCourseSchema } from "./page.schema.ts";
import type { PublicCourse } from "./page.types.ts";

const RESERVED_COURSE_SLUGS = new Set([
  "about",
  "courses",
  "faculty",
  "achievements",
  "contact",
  "admin",
  "api",
  "assets",
]);

/**
 * Matches studentconnect-backend courseSlugSchema
 * (studentconnect-backend/src/modules/websites/website-profiles.schema.ts).
 */
export const courseSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .refine((slug) => !RESERVED_COURSE_SLUGS.has(slug), "Reserved course slug");

export const coursePaginationSchema = z.object({
  limit: z.number().int().min(1).max(50),
  offset: z.number().int().min(0).max(100_000),
  total: z.number().int().min(0),
  has_more: z.boolean(),
});

export interface PublicCoursePagination {
  limit: number;
  offset: number;
  total: number;
  has_more: boolean;
}

export interface PublicCourseCatalogPayload {
  items: PublicCourse[];
  pagination: PublicCoursePagination;
}

export const publicCourseCatalogSchema: z.ZodType<PublicCourseCatalogPayload> =
  z.object({
    items: z.array(publicCourseSchema),
    pagination: coursePaginationSchema,
  });

export const publicCourseDetailSchema: z.ZodType<{ course: PublicCourse }> =
  z.object({
    course: publicCourseSchema,
  });

export type PublicCourseCatalogLookupResult =
  | {
      status: "available";
      data: PublicCourseCatalogPayload;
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

export type PublicCourseDetailLookupResult =
  | {
      status: "available";
      course: PublicCourse;
    }
  | {
      status: "not_found";
      slug: string;
      courseSlug: string;
    }
  | {
      status: "unavailable";
      slug: string;
      courseSlug: string;
    }
  | {
      status: "service_error";
      slug: string;
      courseSlug: string;
      errorCode: string;
    };
