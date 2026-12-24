import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Section } from "@/components/common/section";
import { prefixPreviewHref } from "@/features/preview/helpers";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: string;
  description?: string | null;
  breadcrumbs?: readonly BreadcrumbItem[];
  previewMode?: boolean;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  previewMode = false,
}: PageHeaderProps) {
  return (
    <Section
      tone="tinted"
      spacing="compact"
      className="border-b border-border/60"
    >
      <div className="space-y-3">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              {breadcrumbs.map((item, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <li
                    key={`${item.label}-${index}`}
                    className="inline-flex items-center gap-1.5"
                  >
                    {index > 0 ? (
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : null}
                    {item.href && !isLast ? (
                      <Link
                        href={
                          previewMode
                            ? prefixPreviewHref(item.href, "/preview")
                            : item.href
                        }
                        className="rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span
                        aria-current={isLast ? "page" : undefined}
                        className={isLast ? "font-medium text-foreground" : undefined}
                      >
                        {item.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : null}

        <h1 className="font-display text-3xl font-[var(--heading-weight)] tracking-tight text-foreground md:text-4xl">
          {title}
        </h1>

        {description?.trim() ? (
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
    </Section>
  );
}
