import { Award } from "lucide-react";
import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { AchievementsSectionData } from "@/features/website";
import { cn } from "@/lib/utils";

export interface AchievementsSectionProps {
  section: AchievementsSectionData;
  tone: "default" | "tinted";
}

/**
 * Renders eligible published achievements without student photos
 * (public backend contract intentionally excludes student achievement images).
 */
export function AchievementsSection({
  section,
  tone,
}: AchievementsSectionProps) {
  if (section.achievements.length === 0) {
    return null;
  }

  const columns: 2 | 3 =
    section.achievements.length === 2 || section.layout === "split" ? 2 : 3;
  const isCentered = section.layout === "centered";

  return (
    <Section
      tone={tone}
      data-section-type="achievements"
      data-section-layout={section.layout}
    >
      <div className="space-y-8">
        <SectionHeading
          title={section.heading?.trim() || "Achievements"}
          description={section.description?.trim() || undefined}
          align={isCentered ? "center" : "left"}
        />

        <ResponsiveGrid columns={columns}>
          {section.achievements.map((item, index) => {
            const summary =
              item.marketing_description?.trim() ||
              item.description?.trim() ||
              null;

            return (
              <Card key={`${item.title}-${item.year ?? index}`}>
                <CardContent
                  className={cn(
                    "flex h-full flex-col gap-3 p-6",
                    isCentered && "items-center text-center"
                  )}
                >
                  <div
                    className={cn(
                      "flex flex-wrap items-center gap-2",
                      isCentered && "justify-center"
                    )}
                  >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] bg-secondary/20 text-foreground">
                      <Award className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {item.category.trim() ? (
                      <Badge variant="muted">{item.category}</Badge>
                    ) : null}
                    {item.year !== null ? (
                      <Badge variant="outline">{item.year}</Badge>
                    ) : null}
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    {item.achievement_source?.trim() ? (
                      <p className="text-xs font-medium text-primary">
                        {item.achievement_source}
                      </p>
                    ) : null}
                  </div>

                  {summary ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {summary}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </ResponsiveGrid>
      </div>
    </Section>
  );
}
