import Link from "next/link";
import { Clock } from "lucide-react";
import { PublicAssetImage } from "@/components/common/public-asset-image";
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
  prefixPreviewHref,
  resolveDisplayAssetSrc,
} from "@/features/preview/helpers";
import {
  PUBLIC_PAGE_ROUTES,
  type PublicCourse,
} from "@/features/website";
import {
  formatCourseDuration,
  formatCoursePrice,
  type SectionRenderContext,
} from "./format-helpers";

export interface CourseCardProps {
  course: PublicCourse;
  context: SectionRenderContext;
  hideImage?: boolean;
  showEligibility?: boolean;
}

/**
 * Shared public course card reused by homepage `FeaturedCoursesSection`
 * and the `/courses` catalog page.
 */
export function CourseCard({
  course,
  context,
  hideImage = false,
  showEligibility = false,
}: CourseCardProps) {
  const coverAsset = resolveDisplayAssetSrc(
    course.cover_image_url,
    context.slug,
    context.previewMode
  );
  const duration = formatCourseDuration(course.duration);
  const price = formatCoursePrice(course.price, context.contact.country_code);
  const basePath = context.basePath ?? "";
  const detailHref = prefixPreviewHref(
    `${PUBLIC_PAGE_ROUTES.courses}/${encodeURIComponent(course.slug)}`,
    basePath
  );
  const enquiryHref = context.leadGenerationEnabled
    ? prefixPreviewHref(
        `${PUBLIC_PAGE_ROUTES.contact}?course=${encodeURIComponent(course.slug)}`,
        basePath
      )
    : null;
  const eligibility =
    showEligibility && course.eligibility?.trim()
      ? course.eligibility.trim()
      : null;

  return (
    <Card className="overflow-hidden">
      {!hideImage && coverAsset ? (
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
        {duration || price ? (
          <div className="flex flex-wrap items-center gap-2">
            {duration ? (
              <Badge variant="muted">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {duration}
              </Badge>
            ) : null}
            {price ? <Badge variant="info">{price}</Badge> : null}
          </div>
        ) : null}
        <CardTitle className="text-lg">{course.name}</CardTitle>
      </CardHeader>

      <CardContent className="flex-1 space-y-2.5">
        {course.short_description.trim() ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {course.short_description}
          </p>
        ) : null}
        {eligibility ? (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Eligibility: </span>
            {eligibility}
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
}
