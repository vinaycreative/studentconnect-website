import type { Metadata } from "next";
import {
  getCurrentWebsiteResolution,
  lookupPublicCourse,
  lookupPublicPage,
  lookupPublicWebsiteConfig,
} from "./resolve.ts";
import { buildNoIndexMetadata, buildWebsitePageMetadata } from "./seo.ts";
import type { PublicPageId } from "./types.ts";

/**
 * Generates tenant-specific metadata for fixed public pages while reusing
 * React `cache()`d lookups so `generateMetadata()` and `page.tsx` share
 * a single backend request per render.
 */
export async function generateTenantPageMetadata(input: {
  page: PublicPageId;
  pathname: string;
  fallbackTitle?: string;
}): Promise<Metadata> {
  const resolved = await getCurrentWebsiteResolution();
  if (resolved.status !== "available") {
    return buildNoIndexMetadata("Website not found");
  }

  const [configResult, pageResult] = await Promise.all([
    lookupPublicWebsiteConfig(resolved.website.slug),
    lookupPublicPage(resolved.website.slug, input.page),
  ]);

  if (configResult.status !== "available" || pageResult.status !== "available") {
    return buildNoIndexMetadata("Website not found");
  }

  return buildWebsitePageMetadata({
    config: configResult.config,
    pageSeo: pageResult.data.seo,
    fallbackTitle: input.fallbackTitle,
    pathname: input.pathname,
    ogType: "website",
  });
}

/**
 * Generates tenant-specific metadata for `/courses/[slug]`.
 */
export async function generateTenantCourseMetadata(
  courseSlug: string
): Promise<Metadata> {
  const resolved = await getCurrentWebsiteResolution();
  if (resolved.status !== "available") {
    return buildNoIndexMetadata("Website not found");
  }

  const [configResult, courseResult] = await Promise.all([
    lookupPublicWebsiteConfig(resolved.website.slug),
    lookupPublicCourse(resolved.website.slug, courseSlug),
  ]);

  if (
    configResult.status !== "available" ||
    courseResult.status !== "available"
  ) {
    return buildNoIndexMetadata("Course not found");
  }

  const course = courseResult.course;
  return buildWebsitePageMetadata({
    config: configResult.config,
    pageSeo: course.seo ?? {
      title: `${course.name} | ${configResult.config.branding.display_name}`,
      description: course.short_description || course.description,
      social_image_url: course.cover_image_url,
    },
    fallbackTitle: course.name,
    pathname: `/courses/${encodeURIComponent(course.slug)}`,
    ogType: "article",
  });
}
