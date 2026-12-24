import { User } from "lucide-react";
import { PublicAssetImage } from "@/components/common/public-asset-image";
import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { resolveDisplayAssetSrc } from "@/features/preview/helpers";
import type { FacultyShowcaseSectionData } from "@/features/website";
import { cn } from "@/lib/utils";
import type { SectionRenderContext } from "./format-helpers";

export interface FacultyShowcaseSectionProps {
  section: FacultyShowcaseSectionData;
  context: SectionRenderContext;
  tone: "default" | "tinted";
}

function FacultyPlaceholder() {
  return (
    <div
      className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground"
      aria-hidden="true"
    >
      <User className="h-8 w-8" />
    </div>
  );
}

export function FacultyShowcaseSection({
  section,
  context,
  tone,
}: FacultyShowcaseSectionProps) {
  if (section.faculty.length === 0) {
    return null;
  }

  const columns: 2 | 3 =
    section.faculty.length === 2 || section.layout === "split" ? 2 : 3;
  const isCentered = section.layout === "centered";
  const isMinimal = section.layout === "minimal";

  return (
    <Section
      tone={tone}
      data-section-type="faculty_showcase"
      data-section-layout={section.layout}
    >
      <div className="space-y-8">
        <SectionHeading
          title={section.heading?.trim() || "Our Faculty"}
          description={section.description?.trim() || undefined}
          align={isCentered ? "center" : "left"}
        />

        <ResponsiveGrid columns={columns}>
          {section.faculty.map((member, index) => {
            const photoAsset = resolveDisplayAssetSrc(
              member.photo_url,
              context.slug,
              context.previewMode
            );
            const experienceText =
              member.experience_years !== null && member.experience_years > 0
                ? `${member.experience_years} ${member.experience_years === 1 ? "year" : "years"} experience`
                : null;
            const specializations = member.specializations.filter((item) =>
              item.trim()
            );

            return (
              <Card key={`${member.display_name}-${index}`} className="overflow-hidden">
                <CardContent
                  className={cn(
                    "flex h-full flex-col gap-4 p-6",
                    isCentered && "items-center text-center"
                  )}
                >
                  {!isMinimal ? (
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
                      {photoAsset ? (
                        <PublicAssetImage
                          src={photoAsset.src}
                          alt={
                            member.photo_alt_text?.trim() || member.display_name
                          }
                          width={80}
                          height={80}
                          loading="lazy"
                          className="h-full w-full object-cover"
                          fallback={<FacultyPlaceholder />}
                        />
                      ) : (
                        <FacultyPlaceholder />
                      )}
                    </div>
                  ) : null}

                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">
                      {member.display_name}
                    </h3>
                    {member.designation.trim() ? (
                      <p className="text-sm font-medium text-primary">
                        {member.designation}
                      </p>
                    ) : null}
                    {member.qualification.trim() ? (
                      <p className="text-xs text-muted-foreground">
                        {member.qualification}
                      </p>
                    ) : null}
                    {experienceText ? (
                      <p className="text-xs text-muted-foreground">
                        {experienceText}
                      </p>
                    ) : null}
                  </div>

                  {specializations.length > 0 ? (
                    <div
                      className={cn(
                        "flex flex-wrap gap-1.5",
                        isCentered && "justify-center"
                      )}
                    >
                      {specializations.map((spec, specIndex) => (
                        <Badge key={`${spec}-${specIndex}`} variant="muted">
                          {spec}
                        </Badge>
                      ))}
                    </div>
                  ) : null}

                  {!isMinimal && member.biography.trim() ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {member.biography}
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
