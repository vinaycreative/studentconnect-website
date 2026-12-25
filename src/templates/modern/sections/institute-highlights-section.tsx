import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { Card, CardContent } from "@/components/ui/card";
import type { InstituteHighlightsSectionData } from "@/features/website";
import { cn } from "@/lib/utils";
import { getHighlightIcon } from "./format-helpers";

export interface InstituteHighlightsSectionProps {
  section: InstituteHighlightsSectionData;
  tone: "default" | "tinted";
}

export function InstituteHighlightsSection({
  section,
  tone,
}: InstituteHighlightsSectionProps) {
  const items = section.items.filter(
    (item) => item.label.trim() && item.value.trim()
  );

  if (items.length === 0) {
    return null;
  }

  const columns: 2 | 3 | 4 =
    items.length === 2 ? 2 : items.length === 3 ? 3 : 4;
  const isCentered = section.layout === "centered";
  const isMinimal = section.layout === "minimal";
  const isCards = section.layout === "cards" || section.layout === "standard";

  return (
    <Section
      tone={tone}
      spacing={isMinimal ? "compact" : "default"}
      data-section-type="institute_highlights"
      data-section-layout={section.layout}
    >
      <div className="space-y-8">
        {section.heading?.trim() || section.description?.trim() ? (
          <SectionHeading
            title={section.heading?.trim() || "Highlights"}
            description={section.description?.trim() || undefined}
            align={isCentered ? "center" : "left"}
          />
        ) : null}

        <ResponsiveGrid columns={columns} className="gap-4 md:gap-6">
          {items.map((item, index) => {
            const Icon = getHighlightIcon(item.icon);

            if (isMinimal) {
              return (
                <div
                  key={`${item.label}-${index}`}
                  className={cn(
                    "space-y-1 border-l-2 border-primary pl-4",
                    isCentered && "border-l-0 pl-0 text-center"
                  )}
                >
                  <p className="font-display text-2xl font-[var(--heading-weight)] tracking-tight text-foreground md:text-3xl">
                    {item.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                </div>
              );
            }

            if (!isCards) {
              return (
                <div
                  key={`${item.label}-${index}`}
                  className={cn(
                    "flex flex-col gap-2 py-2",
                    isCentered && "items-center text-center"
                  )}
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="font-display text-3xl font-[var(--heading-weight)] tracking-tight text-foreground">
                    {item.value}
                  </p>
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </p>
                </div>
              );
            }

            return (
              <Card key={`${item.label}-${index}`}>
                <CardContent className="flex flex-col gap-3 p-6">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-3xl font-[var(--heading-weight)] tracking-tight text-foreground">
                      {item.value}
                    </p>
                    <p className="text-sm font-medium text-muted-foreground">
                      {item.label}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </ResponsiveGrid>
      </div>
    </Section>
  );
}
