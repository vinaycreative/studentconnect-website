import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, MapPin } from "lucide-react";
import { PublicAssetImage } from "@/components/common/public-asset-image";
import { Section } from "@/components/common/section";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  prefixPreviewHref,
  resolveDisplayAssetSrc,
} from "@/features/preview/helpers";
import {
  PUBLIC_PAGE_ROUTES,
  type PublicCourse,
  type PublicWebsiteConfig,
} from "@/features/website";
import { cn } from "@/lib/utils";
import { PageHeader } from "../page-header";
import {
  formatCourseDuration,
  formatCoursePrice,
} from "../sections/format-helpers";

export interface CourseBranchSummary {
  name: string;
  city: string;
}

export interface CourseDetailViewProps {
  config: PublicWebsiteConfig;
  course: PublicCourse;
  /** Optional friendly branch info resolved strictly from eligible public branches. */
  branches?: readonly CourseBranchSummary[];
  previewMode?: boolean;
}

export function CourseDetailView({
  config,
  course,
  branches = [],
  previewMode = false,
}: CourseDetailViewProps) {
  const basePath = previewMode ? "/preview" : "";
  const coverAsset = resolveDisplayAssetSrc(
    course.cover_image_url,
    config.slug,
    previewMode
  );
  const duration = formatCourseDuration(course.duration);
  const price = formatCoursePrice(course.price, config.contact.country_code);
  const highlights = course.highlights.filter(
    (item) => item.title.trim() || item.description.trim()
  );
  const enquiryHref = config.lead_generation.enabled
    ? prefixPreviewHref(
        `${PUBLIC_PAGE_ROUTES.contact}?course=${encodeURIComponent(course.slug)}`,
        basePath
      )
    : null;

  return (
    <div data-view="course-detail">
      <PageHeader
        title={course.name}
        description={course.short_description.trim() || null}
        previewMode={previewMode}
        breadcrumbs={[
          { label: "Home", href: PUBLIC_PAGE_ROUTES.home },
          { label: "Courses", href: PUBLIC_PAGE_ROUTES.courses },
          { label: course.name },
        ]}
      />

      <Section tone="default">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {coverAsset ? (
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-muted">
                <PublicAssetImage
                  src={coverAsset.src}
                  alt={course.cover_image_alt_text?.trim() || course.name}
                  width={960}
                  height={540}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            ) : null}

            {course.description.trim() ? (
              <section className="space-y-3" aria-labelledby="course-overview-heading">
                <h2
                  id="course-overview-heading"
                  className="text-2xl font-[var(--heading-weight)] tracking-tight"
                >
                  Overview
                </h2>
                <p className="whitespace-pre-line text-base leading-relaxed text-muted-foreground">
                  {course.description}
                </p>
              </section>
            ) : null}

            {course.eligibility?.trim() ? (
              <section
                className="space-y-3"
                aria-labelledby="course-eligibility-heading"
              >
                <h2
                  id="course-eligibility-heading"
                  className="text-2xl font-[var(--heading-weight)] tracking-tight"
                >
                  Eligibility
                </h2>
                <p className="whitespace-pre-line text-base leading-relaxed text-muted-foreground">
                  {course.eligibility}
                </p>
              </section>
            ) : null}

            {highlights.length > 0 ? (
              <section
                className="space-y-4"
                aria-labelledby="course-highlights-heading"
              >
                <h2
                  id="course-highlights-heading"
                  className="text-2xl font-[var(--heading-weight)] tracking-tight"
                >
                  Course Highlights
                </h2>
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {highlights.map((item, index) => (
                    <li
                      key={`${item.title}-${index}`}
                      className="flex items-start gap-3 rounded-[var(--radius-card)] border border-border bg-card p-5"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-foreground">
                          {item.title}
                        </h3>
                        {item.description.trim() ? (
                          <p className="text-sm leading-relaxed text-muted-foreground">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <aside className="lg:col-span-4">
            <Card className="lg:sticky lg:top-6">
              <CardContent className="space-y-5 p-6">
                <div className="space-y-3">
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    Course Summary
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {duration ? (
                      <Badge variant="muted">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {duration}
                      </Badge>
                    ) : null}
                    {price ? <Badge variant="info">{price}</Badge> : null}
                  </div>
                </div>

                {branches.length > 0 ? (
                  <>
                    <Separator />
                    <div className="space-y-2.5">
                      <h3 className="text-sm font-semibold text-foreground">
                        Available Branches
                      </h3>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {branches.map((branch, index) => (
                          <li
                            key={`${branch.name}-${index}`}
                            className="flex items-start gap-2"
                          >
                            <MapPin
                              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                              aria-hidden="true"
                            />
                            <span>
                              {[branch.name, branch.city]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : null}

                {enquiryHref ? (
                  <>
                    <Separator />
                    <Link
                      href={enquiryHref}
                      className={cn(
                        buttonVariants({ variant: "default", size: "lg" }),
                        "min-h-[44px] w-full"
                      )}
                    >
                      Enquire about this course
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </>
                ) : null}

                <Link
                  href={prefixPreviewHref(PUBLIC_PAGE_ROUTES.courses, basePath)}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                    "w-full"
                  )}
                >
                  Back to all courses
                </Link>
              </CardContent>
            </Card>
          </aside>
        </div>
      </Section>
    </div>
  );
}
