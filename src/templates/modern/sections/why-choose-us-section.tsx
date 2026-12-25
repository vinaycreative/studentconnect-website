import { CheckCircle2 } from "lucide-react";
import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { Card, CardContent } from "@/components/ui/card";
import type { WhyChooseUsSectionData } from "@/features/website";
import { cn } from "@/lib/utils";

export interface WhyChooseUsSectionProps {
  section: WhyChooseUsSectionData;
  tone: "default" | "tinted";
}

export function WhyChooseUsSection({
  section,
  tone,
}: WhyChooseUsSectionProps) {
  const items = section.items.filter(
    (item) => item.title.trim() || item.description.trim()
  );

  if (items.length === 0) {
    return null;
  }

  const columns: 2 | 3 = items.length === 2 || section.layout === "split" ? 2 : 3;
  const isCentered = section.layout === "centered";
  const isMinimal = section.layout === "minimal";

  return (
    <Section
      tone={tone}
      data-section-type="why_choose_us"
      data-section-layout={section.layout}
    >
      <div className="space-y-8">
        <SectionHeading
          title={section.heading?.trim() || "Why Choose Us"}
          description={section.description?.trim() || undefined}
          align={isCentered ? "center" : "left"}
        />

        <ResponsiveGrid columns={columns}>
          {items.map((item, index) => {
            if (isMinimal) {
              return (
                <div
                  key={`${item.title}-${index}`}
                  className={cn(
                    "flex items-start gap-3 py-1",
                    isCentered && "flex-col items-center text-center"
                  )}
                >
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-foreground">
                      {item.title}
                    </h3>
                    {item.description.trim() ? (
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            }

            return (
              <Card key={`${item.title}-${index}`}>
                <CardContent
                  className={cn(
                    "flex flex-col gap-3 p-6",
                    isCentered && "items-center text-center"
                  )}
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-primary/10 text-primary">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  {item.description.trim() ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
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
