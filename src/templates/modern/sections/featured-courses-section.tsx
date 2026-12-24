import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { PublicAssetImage } from "@/components/common/public-asset-image";
import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  PUBLIC_PAGE_ROUTES,
  resolvePublicAssetProxySrc,
  type FeaturedCoursesSectionData,
} from "@/features/website";
import { cn } from "@/lib/utils";
import {
  formatCourseDuration,
  formatCoursePrice,
  type SectionRenderContext,
} from "./format-helpers";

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
              href={PUBLIC_PAGE_ROUTES.courses}
              className={buttonVariants({ variant: "outline", size: "default" })}
            >
              View all courses
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <ResponsiveGrid columns={columns}>
          {section.courses.map((course) => {
            const coverAsset = resolvePublicAssetProxySrc(
              course.cover_image_url,
              context.slug
            );
            const duration = formatCourseDuration(course.duration);
            const price = formatCoursePrice(
              course.price,
              context.contact.country_code
            );
            const detailHref = `${PUBLIC_PAGE_ROUTES.courses}/${encodeURIComponent(course.slug)}`;
            const enquiryHref = context.leadGenerationEnabled
              ? `${PUBLIC_PAGE_ROUTES.contact}?course=${encodeURIComponent(course.slug)}`
              : null;

            return (
              <Card key={course.slug} className="overflow-hidden">
                {!isMinimal && coverAsset ? (
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-border bg-muted">
                    <PublicAssetImage
                      src={coverAsset.src}
                      alt={course.cover_image_alt_text?.trim() || course.name}
                      width={640}
                      height={400}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}

                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {duration ? (
                      <Badge variant="muted">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {duration}
                      </Badge>
                    ) : null}
                    {price ? <Badge variant="info">{price}</Badge> : null}
                  </div>
                  <CardTitle className="text-lg">{course.name}</CardTitle>
                </CardHeader>

                <CardContent className="flex-1">
                  {course.short_description.trim() ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {course.short_description}
                    </p>
                  ) : null}
                </CardContent>

                <CardFooter className="flex-wrap gap-2 pt-2">
                  <Link
                    href={detailHref}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Course details
                  </Link>
                  {enquiryHref ? (
                    <Link
                      href={enquiryHref}
                      className={buttonVariants({ variant: "default", size: "sm" })}
                    >
                      Enquire
                    </Link>
                  ) : null}
                </CardFooter>
              </Card>
            );
          })}
        </ResponsiveGrid>
      </div>
    </Section>
  );
}
