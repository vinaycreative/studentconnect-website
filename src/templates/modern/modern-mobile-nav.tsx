"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { MobileNavDrawer } from "@/components/ui/mobile-nav-drawer";
import { Separator } from "@/components/ui/separator";
import { prefixPreviewHref } from "@/features/preview/helpers";
import { usePreviewMode } from "@/features/preview/preview-context";
import type { PublicPageId, SafeNavigationLink } from "@/features/website";
import { cn } from "@/lib/utils";
import { ModernNavLinks } from "./modern-nav-links";

export interface ModernMobileNavProps {
  displayName: string;
  items: SafeNavigationLink[];
  initialPage?: PublicPageId;
  enquiryHref: string | null;
  enquiryLabel: string;
  phoneLabel: string | null;
  phoneHref: string | null;
  emailLabel: string | null;
  emailHref: string | null;
}

export function ModernMobileNav({
  displayName,
  items,
  initialPage,
  enquiryHref,
  enquiryLabel,
  phoneLabel,
  phoneHref,
  emailLabel,
  emailHref,
}: ModernMobileNavProps) {
  const [open, setOpen] = useState(false);
  const previewMode = usePreviewMode();
  const close = () => setOpen(false);
  const hasContacts = Boolean(phoneHref || emailHref);
  const resolvedEnquiryHref = enquiryHref
    ? prefixPreviewHref(enquiryHref, previewMode.basePath)
    : null;

  return (
    <MobileNavDrawer
      open={open}
      onOpenChange={setOpen}
      title={displayName}
      description={`Navigate ${displayName}`}
      triggerLabel={`Open navigation menu for ${displayName}`}
    >
      <div className="flex flex-col gap-5">
        <ModernNavLinks
          items={items}
          initialPage={initialPage}
          orientation="vertical"
          onNavigate={close}
        />

        {resolvedEnquiryHref ? (
          <Link
            href={resolvedEnquiryHref}
            onClick={close}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "w-full"
            )}
          >
            {enquiryLabel}
          </Link>
        ) : null}

        {hasContacts ? (
          <>
            <Separator />
            <div className="flex flex-col gap-2">
              {phoneHref && phoneLabel ? (
                previewMode.enabled ? (
                  <span
                    aria-disabled="true"
                    title="Disabled in draft preview"
                    className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm text-muted-foreground"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="truncate">{phoneLabel}</span>
                  </span>
                ) : (
                  <a
                    href={phoneHref}
                    className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="truncate">{phoneLabel}</span>
                  </a>
                )
              ) : null}
              {emailHref && emailLabel ? (
                previewMode.enabled ? (
                  <span
                    aria-disabled="true"
                    title="Disabled in draft preview"
                    className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm text-muted-foreground"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="truncate">{emailLabel}</span>
                  </span>
                ) : (
                  <a
                    href={emailHref}
                    className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="truncate">{emailLabel}</span>
                  </a>
                )
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </MobileNavDrawer>
  );
}
