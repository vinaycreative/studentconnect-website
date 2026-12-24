import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicAssetImage } from "@/components/common/public-asset-image";
import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  prefixPreviewHref,
  resolveDisplayAssetSrc,
} from "@/features/preview/helpers";
import {
  PUBLIC_PAGE_ROUTES,
  type AboutSectionData,
} from "@/features/website";
import { cn } from "@/lib/utils";
import type { SectionRenderContext } from "./format-helpers";

export interface AboutSectionProps {
  section: AboutSectionData;
  context: SectionRenderContext;
  tone: "default" | "tinted";
}

export function AboutSection({ section, context, tone }: AboutSectionProps) {
  const introduction = section.introduction?.trim() || null;
  const vision = section.vision?.trim() || null;
  const mission = section.mission?.trim() || null;
  const teachingApproach = section.teaching_approach?.trim() || null;
  const facilities = section.facilities.filter(
    (item) => item.title.trim() || item.description.trim()
  );
  const imageAsset = resolveDisplayAssetSrc(
    section.image_url,
    context.slug,
    context.previewMode
  );
  const imageAlt =
    section.image_alt_text?.trim() ||
    section.heading?.trim() ||
    context.displayName;

  const hasContent = Boolean(
    section.heading?.trim() ||
      section.description?.trim() ||
      introduction ||
      vision ||
      mission ||
      teachingApproach ||
      facilities.length > 0 ||
      imageAsset
  );

  if (!hasContent) {
    return null;
  }

  const isCentered = section.layout === "centered";
  const isSplit = section.layout === "split" && Boolean(imageAsset);
  const details = [
    { title: "Vision", body: vision },
    { title: "Mission", body: mission },
    { title: "Teaching Approach", body: teachingApproach },
  ].filter((item): item is { title: string; body: string } => Boolean(item.body));

  const mainText = (
    <div className={cn("space-y-5", isCentered && "mx-auto max-w-3xl text-center")}>
      <SectionHeading
        title={section.heading?.trim() || `About ${context.displayName}`}
        description={section.description?.trim() || undefined}
        align={isCentered ? "center" : "left"}
      />

      {introduction ? (
        <p className="whitespace-pre-line text-base leading-relaxed text-muted-foreground">
          {introduction}
        </p>
      ) : null}

      {context.hasAboutPage ? (
        <div className={cn(isCentered && "flex justify-center")}>
          <Link
            href={prefixPreviewHref(PUBLIC_PAGE_ROUTES.about, context.basePath ?? "")}
            className={buttonVariants({ variant: "outline", size: "default" })}
          >
            Learn more
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </div>
  );

  return (
    <Section
      tone={tone}
      data-section-type="about"
      data-section-layout={section.layout}
    >
      <div className="space-y-10">
        {isSplit ? (
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">{mainText}</div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-muted">
                <PublicAssetImage
                  src={imageAsset!.src}
                  alt={imageAlt}
                  width={900}
                  height={675}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        ) : (
          <>
            {mainText}
            {imageAsset && section.layout !== "minimal" ? (
              <div className={cn("overflow-hidden rounded-[var(--radius-card)] border border-border bg-muted", isCentered && "mx-auto max-w-4xl")}>
                <PublicAssetImage
                  src={imageAsset.src}
                  alt={imageAlt}
                  width={960}
                  height={540}
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            ) : null}
          </>
        )}

        {details.length > 0 ? (
          <ResponsiveGrid columns={details.length === 2 ? 2 : 3}>
            {details.map((item) => (
              <Card key={item.title}>
                <CardContent className="space-y-2 p-6">
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </CardContent>
              </Card>
            ))}
          </ResponsiveGrid>
        ) : null}

        {facilities.length > 0 ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Facilities
            </h3>
            <ResponsiveGrid columns={facilities.length === 2 ? 2 : 3}>
              {facilities.map((item, index) => (
                <div
                  key={`${item.title}-${index}`}
                  className="rounded-[var(--radius-card)] border border-border bg-card p-5"
                >
                  <h4 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h4>
                  {item.description.trim() ? (
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </ResponsiveGrid>
          </div>
        ) : null}
      </div>
    </Section>
  );
}
