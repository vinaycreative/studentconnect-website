import Link from "next/link";
import { PublicAssetImage } from "@/components/common/public-asset-image";
import {
  prefixPreviewHref,
  resolveDisplayAssetSrc,
} from "@/features/preview/helpers";
import type { PublicWebsiteConfig } from "@/features/website";
import { cn } from "@/lib/utils";

export interface ModernBrandMarkProps {
  config: PublicWebsiteConfig;
  size?: "default" | "compact" | "centered";
  previewMode?: boolean;
  className?: string;
}

/**
 * Displays the institute's controlled published logo (when eligible) alongside
 * or falling back to its configured display name. Never exposes private storage
 * paths or falls back to another institute's branding.
 */
export function ModernBrandMark({
  config,
  size = "default",
  previewMode = false,
  className,
}: ModernBrandMarkProps) {
  const displayName = config.branding.display_name;
  const logoAsset = resolveDisplayAssetSrc(
    config.branding.logo_url,
    config.slug,
    previewMode
  );
  const homeHref = previewMode ? prefixPreviewHref("/", "/preview") : "/";
  const logoAlt = config.branding.logo_alt_text?.trim() || displayName;

  const heightClass =
    size === "compact"
      ? "h-8 max-w-[140px]"
      : size === "centered"
        ? "h-11 max-w-[200px]"
        : "h-9 max-w-[168px]";

  const nameText = (
    <span
      className={cn(
        "min-w-0 font-display font-[var(--heading-weight)] tracking-tight text-foreground",
        size === "compact" ? "text-base" : "text-lg",
        size === "centered" && "text-xl"
      )}
    >
      {displayName}
    </span>
  );

  return (
    <Link
      href={homeHref}
      className={cn(
        "inline-flex min-w-0 max-w-full items-center gap-3 rounded-[var(--radius-control)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        size === "centered" && "flex-col gap-2 text-center",
        className
      )}
    >
      {logoAsset ? (
        <PublicAssetImage
          src={logoAsset.src}
          alt={logoAlt}
          width={168}
          height={size === "compact" ? 32 : size === "centered" ? 44 : 36}
          className={cn("w-auto shrink-0 object-contain", heightClass)}
          fallback={null}
        />
      ) : null}
      {logoAsset ? (
        <span
          className={cn(
            "min-w-0 truncate font-display font-semibold tracking-tight text-foreground",
            size === "compact" ? "text-sm" : "text-base",
            size === "centered" && "text-lg"
          )}
        >
          {displayName}
        </span>
      ) : (
        nameText
      )}
    </Link>
  );
}
