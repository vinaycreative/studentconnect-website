"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PublicTestimonial } from "@/features/website";

export interface TestimonialsCarouselProps {
  items: PublicTestimonial[];
}

function RatingStars({ rating }: { rating: number }) {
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

/**
 * Accessible manual testimonial carousel (no auto-advance, keyboard safe,
 * respects prefers-reduced-motion).
 */
export function TestimonialsCarousel({ items }: TestimonialsCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const count = items.length;
  const safeIndex = activeIndex < count ? activeIndex : 0;
  const current = items[safeIndex];

  if (!current) {
    return null;
  }

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Card>
        <CardContent className="space-y-4 p-6 sm:p-8">
          {current.rating !== null ? <RatingStars rating={current.rating} /> : null}
          <blockquote className="text-base leading-relaxed text-foreground sm:text-lg">
            “{current.text}”
          </blockquote>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {current.author_name}
              </p>
              {current.course_or_designation?.trim() ? (
                <p className="text-xs text-muted-foreground">
                  {current.course_or_designation}
                </p>
              ) : null}
            </div>
            <Badge variant="muted">
              {current.author_type === "parent" ? "Parent" : "Student"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {count > 1 ? (
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {safeIndex + 1} of {count}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goPrev}
              aria-label="Previous testimonial"
              className="min-h-[44px] min-w-[44px]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goNext}
              aria-label="Next testimonial"
              className="min-h-[44px] min-w-[44px]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
