import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicAssetImage } from "@/components/common/public-asset-image";
import { Section } from "@/components/common/section";
import { buttonVariants } from "@/components/ui/button";
import { resolveDisplayAssetSrc } from "@/features/preview/helpers";
import type { HeroSectionData } from "@/features/website";
import { cn } from "@/lib/utils";
import {
  resolveHeroCtaHref,
  type SectionRenderContext,
} from "./format-helpers";

export interface HeroSectionProps {
  section: HeroSectionData;
  context: SectionRenderContext;
  isPrimaryHeading?: boolean;
}

export function HeroSection({
  section,
  context,
  isPrimaryHeading = true,
}: HeroSectionProps) {
  const heading = section.heading?.trim() || context.displayName;
  const description = section.description?.trim() || null;
  const ctaLabel = section.cta_label?.trim() || null;
  const ctaHref = ctaLabel ? resolveHeroCtaHref(section.cta_action, context) : null;
  const imageAsset = resolveDisplayAssetSrc(
    section.image_url,
    context.slug,
    context.previewMode
  );
  const imageAlt = section.image_alt_text?.trim() || heading;

  const isCentered = section.layout === "centered";
  const isSplit = section.layout === "split" && Boolean(imageAsset);
  const isMinimal = section.layout === "minimal";
  const HeadingTag = isPrimaryHeading ? "h1" : "h2";

  const copyBlock = (
    <div
      className={cn(
        "space-y-5",
        isCentered && "mx-auto max-w-3xl text-center",
        !isCentered && !isSplit && "max-w-3xl"
      )}
    >
      <HeadingTag
        className={cn(
          "font-display font-[var(--heading-weight)] leading-tight tracking-tight text-foreground",
          isMinimal
            ? "text-3xl md:text-4xl"
            : "text-3xl sm:text-4xl lg:text-5xl"
        )}
      >
        {heading}
      </HeadingTag>

      {description ? (
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      ) : null}

      {ctaHref && ctaLabel ? (
        <div className={cn("pt-1", isCentered && "flex justify-center")}>
          <Link
            href={ctaHref}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "min-h-[44px]"
            )}
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </div>
  );

  const mediaBlock = imageAsset ? (
    <div
      className={cn(
        "overflow-hidden rounded-[var(--radius-card)] border border-border bg-muted",
        isCentered && "mx-auto mt-10 max-w-4xl",
        !isCentered && !isSplit && "mt-8 max-w-4xl"
      )}
    >
      <PublicAssetImage
        src={imageAsset.src}
        alt={imageAlt}
        width={960}
        height={600}
        className="aspect-[16/10] w-full object-cover"
      />
    </div>
  ) : null;

  return (
    <Section
      tone={isMinimal ? "default" : "tinted"}
      spacing={isMinimal ? "default" : "spacious"}
      data-section-type="hero"
      data-section-layout={section.layout}
      className="border-b border-border/60"
    >
      {isSplit ? (
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">{copyBlock}</div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-muted shadow-xs">
              <PublicAssetImage
                src={imageAsset!.src}
                alt={imageAlt}
                width={960}
                height={720}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      ) : (
        <div>
          {copyBlock}
          {!isMinimal ? mediaBlock : null}
        </div>
      )}
    </Section>
  );
}
