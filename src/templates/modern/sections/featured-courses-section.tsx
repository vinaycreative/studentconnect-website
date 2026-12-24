import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { buttonVariants } from "@/components/ui/button";
import { prefixPreviewHref } from "@/features/preview/helpers";
import {
  PUBLIC_PAGE_ROUTES,
  type FeaturedCoursesSectionData,
} from "@/features/website";
import { cn } from "@/lib/utils";
import { CourseCard } from "./course-card";
import type { SectionRenderContext } from "./format-helpers";

export interface FeaturedCoursesSectionProps {
  section: FeaturedCoursesSectionData;
  context: SectionRenderContext;
  tone: "default" | "tinted";
}

export function FeaturedCoursesSection({
  section,
  context,
  tone,
}: FeaturedCoursesSectionProps) {
  if (section.courses.length === 0) {
    return null;
  }

  const columns: 2 | 3 =
    section.courses.length === 2 || section.layout === "split" ? 2 : 3;
  const isCentered = section.layout === "centered";
  const isMinimal = section.layout === "minimal";

  return (
    <Section
      tone={tone}
      data-section-type="featured_courses"
      data-section-layout={section.layout}
    >
      <div className="space-y-8">
        <div
          className={cn(
            "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
            isCentered && "sm:flex-col sm:items-center sm:text-center"
          )}
        >
          <SectionHeading
            title={section.heading?.trim() || "Featured Courses"}
            description={section.description?.trim() || undefined}
            align={isCentered ? "center" : "left"}
          />
          {context.hasCoursesPage ? (
            <Link
              href={prefixPreviewHref(PUBLIC_PAGE_ROUTES.courses, context.basePath ?? "")}
              className={buttonVariants({ variant: "outline", size: "default" })}
            >
              View all courses
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <ResponsiveGrid columns={columns}>
          {section.courses.map((course) => (
            <CourseCard
              key={course.slug}
              course={course}
              context={context}
              hideImage={isMinimal}
            />
          ))}
        </ResponsiveGrid>
      </div>
    </Section>
  );
}
