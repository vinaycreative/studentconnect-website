"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { prefixPreviewHref } from "@/features/preview/helpers";
import { usePreviewMode } from "@/features/preview/preview-context";
import type { PublicPageId, SafeNavigationLink } from "@/features/website";
import { cn } from "@/lib/utils";

export interface ModernNavLinksProps {
  items: SafeNavigationLink[];
  initialPage?: PublicPageId;
  orientation?: "horizontal" | "vertical";
  compact?: boolean;
  onNavigate?: () => void;
  className?: string;
}

function isLinkActive(
  resolvedHref: string,
  item: SafeNavigationLink,
  pathname: string | null,
  initialPage?: PublicPageId
): boolean {
  if (pathname) {
    if (item.href === "/") {
      return pathname === resolvedHref;
    }
    return pathname === resolvedHref || pathname.startsWith(`${resolvedHref}/`);
  }
  return initialPage === item.page;
}

export function ModernNavLinks({
  items,
  initialPage,
  orientation = "horizontal",
  compact = false,
  onNavigate,
  className,
}: ModernNavLinksProps) {
  const pathname = usePathname();
  const previewMode = usePreviewMode();

  if (items.length === 0) {
    return null;
  }

  return (
    <ul
      className={cn(
        orientation === "horizontal"
          ? "flex flex-wrap items-center gap-1"
          : "flex flex-col gap-1",
        className
      )}
    >
      {items.map((item) => {
        const href = prefixPreviewHref(item.href, previewMode.basePath);
        const active = isLinkActive(href, item, pathname, initialPage);

        return (
          <li key={item.page}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={cn(
                "inline-flex items-center rounded-[var(--radius-control)] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
                orientation === "vertical"
                  ? "min-h-[44px] w-full px-3 py-2 text-base"
                  : compact
                    ? "px-2.5 py-1.5 text-sm"
                    : "px-3 py-2 text-sm",
                active
                  ? "bg-surface-tinted text-primary"
                  : "text-foreground/85 hover:bg-muted hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
