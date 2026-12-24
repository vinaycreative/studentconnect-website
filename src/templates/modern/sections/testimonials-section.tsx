import { Star } from "lucide-react";
import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { TestimonialsSectionData } from "@/features/website";
import { cn } from "@/lib/utils";
import { TestimonialsCarousel } from "./testimonials-carousel";

export interface TestimonialsSectionProps {
  section: TestimonialsSectionData;
  tone: "default" | "tinted";
}

function TestimonialRating({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5 text-secondary"
      aria-label={`Rated ${rating} out of 5`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={
            index < rating ? "h-4 w-4 fill-current" : "h-4 w-4 text-border"
          }
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function TestimonialsSection({
  section,
  tone,
}: TestimonialsSectionProps) {
  if (section.testimonials.length === 0) {
    return null;
  }

  const isCentered =
    section.layout === "centered" || section.presentation === "carousel";
  const columns: 2 | 3 =
    section.testimonials.length === 2 || section.layout === "split" ? 2 : 3;

  return (
    <Section
      tone={tone}
      data-section-type="testimonials"
      data-section-layout={section.layout}
      data-testimonials-presentation={section.presentation}
    >
      <div className="space-y-8">
        <SectionHeading
          title={section.heading?.trim() || "Testimonials"}
          description={section.description?.trim() || undefined}
          align={isCentered ? "center" : "left"}
        />

        {section.presentation === "carousel" ? (
          <TestimonialsCarousel items={section.testimonials} />
        ) : section.presentation === "quotes" ? (
          <ResponsiveGrid columns={columns}>
            {section.testimonials.map((item, index) => (
              <figure
                key={`${item.author_name}-${index}`}
                className={cn(
                  "flex h-full flex-col justify-between gap-4 border-l-2 border-primary pl-5",
                  isCentered && "border-l-0 pl-0 text-center"
                )}
              >
                <div className="space-y-3">
                  {item.rating !== null ? (
                    <div className={cn(isCentered && "flex justify-center")}>
                      <TestimonialRating rating={item.rating} />
                    </div>
                  ) : null}
                  <blockquote className="text-base leading-relaxed text-foreground">
                    “{item.text}”
                  </blockquote>
                </div>
                <figcaption className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">
                    {item.author_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[
                      item.author_type === "parent" ? "Parent" : "Student",
                      item.course_or_designation?.trim(),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </figcaption>
              </figure>
            ))}
          </ResponsiveGrid>
        ) : (
          <ResponsiveGrid columns={columns}>
            {section.testimonials.map((item, index) => (
              <Card key={`${item.author_name}-${index}`}>
                <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
                  <div className="space-y-3">
                    {item.rating !== null ? (
                      <TestimonialRating rating={item.rating} />
                    ) : null}
                    <blockquote className="text-sm leading-relaxed text-muted-foreground">
                      “{item.text}”
                    </blockquote>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {item.author_name}
                      </p>
                      {item.course_or_designation?.trim() ? (
                        <p className="text-xs text-muted-foreground">
                          {item.course_or_designation}
                        </p>
                      ) : null}
                    </div>
                    <Badge variant="muted">
                      {item.author_type === "parent" ? "Parent" : "Student"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </ResponsiveGrid>
        )}
      </div>
    </Section>
  );
}
