"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface PublicAssetImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: "eager" | "lazy";
  fallback?: ReactNode;
}

/**
 * Renders a controlled public website image directly from the same-origin
 * `no-store` asset proxy so revoked assets are never retained by `/_next/image`
 * disk or CDN caches (see DECISIONS.md [004] and [007]).
 * Falls back gracefully when an image is unavailable or revoked.
 */
export function PublicAssetImage({
  src,
  alt,
  className,
  width,
  height,
  loading = "eager",
  fallback = null,
}: PublicAssetImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return <>{fallback}</>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- Intentional plain <img> to preserve live no-store asset revocation.
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={cn("max-w-full object-contain", className)}
    />
  );
}
