import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ResponsiveGrid, Section } from "@/components/common/section";
import { buttonVariants } from "@/components/ui/button";
import { prefixPreviewHref } from "@/features/preview/helpers";
import {
  PUBLIC_PAGE_ROUTES,
  type PublicCourseCatalogPayload,
  type PublicWebsiteConfig,
} from "@/features/website";
import { cn } from "@/lib/utils";
import { CourseCard } from "../sections/course-card";
import { buildSectionContext } from "../sections/format-helpers";

export interface CourseCatalogViewProps {
  config: PublicWebsiteConfig;
  catalog: PublicCourseCatalogPayload;
  previewMode?: boolean;
}

export function CourseCatalogView({
  config,
  catalog,
  previewMode = false,
}: CourseCatalogViewProps) {
  const basePath = previewMode ? "/preview" : "";
  const context = buildSectionContext(config, { previewMode, basePath });
  const { items, pagination } = catalog;
  const hasPrev = pagination.offset > 0;
  const prevOffset = Math.max(0, pagination.offset - pagination.limit);
  const nextOffset = pagination.offset + pagination.limit;
  const hasNext = pagination.has_more;

  const startNum = items.length > 0 ? pagination.offset + 1 : 0;
  const endNum = pagination.offset + items.length;

  return (
    <Section tone="default" data-view="course-catalog">
      {items.length === 0 ? (
        <div className="mx-auto max-w-xl rounded-[var(--radius-card)] border border-border bg-surface-tinted px-6 py-12 text-center">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            No courses available yet
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Published courses will appear here once they become available.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <ResponsiveGrid columns={3}>
            {items.map((course) => (
              <CourseCard
                key={course.slug}
                course={course}
                context={context}
                showEligibility
              />
            ))}
          </ResponsiveGrid>

          {pagination.total > pagination.limit ? (
            <nav
              aria-label="Course catalog pagination"
              className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row"
            >
              <p className="text-sm text-muted-foreground">
                Showing {startNum}–{endNum} of {pagination.total} courses
              </p>
              <div className="flex items-center gap-2">
                {hasPrev ? (
                  <Link
                    href={prefixPreviewHref(
                      prevOffset === 0
                        ? PUBLIC_PAGE_ROUTES.courses
                        : `${PUBLIC_PAGE_ROUTES.courses}?offset=${prevOffset}`,
                      basePath
                    )}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "min-h-[40px]"
                    )}
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </Link>
                ) : null}
                {hasNext ? (
                  <Link
                    href={prefixPreviewHref(
                      `${PUBLIC_PAGE_ROUTES.courses}?offset=${nextOffset}`,
                      basePath
                    )}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "min-h-[40px]"
                    )}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </nav>
          ) : null}
        </div>
      )}
    </Section>
  );
}
