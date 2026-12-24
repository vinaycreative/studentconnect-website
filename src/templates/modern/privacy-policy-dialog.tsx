"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { PublicPrivacySection } from "@/features/website";
import { cn } from "@/lib/utils";

export interface PrivacyPolicyDialogProps {
  displayName: string;
  sections: PublicPrivacySection[];
}

/**
 * Displays published institute-managed privacy policy sections in an accessible
 * dialog without inventing an unapproved `/privacy` route.
 * All headings and body text render strictly as plain React text nodes.
 */
export function PrivacyPolicyDialog({
  displayName,
  sections,
}: PrivacyPolicyDialogProps) {
  if (sections.length === 0) {
    return null;
  }

  return (
    <Dialog.Root>
      <Dialog.Trigger className="rounded-sm text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
        Privacy Policy
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-[1px] transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup className="fixed inset-x-4 top-1/2 z-50 mx-auto flex max-h-[85vh] w-auto max-w-2xl -translate-y-1/2 flex-col rounded-[var(--radius-card)] border border-border bg-background text-foreground shadow-xl transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none">
          <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
            <div className="min-w-0">
              <Dialog.Title className="text-lg font-semibold tracking-tight">
                Privacy Policy
              </Dialog.Title>
              <Dialog.Description className="truncate text-xs text-muted-foreground">
                {displayName}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close privacy policy"
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "min-h-[44px] min-w-[44px] shrink-0"
              )}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="space-y-5 overflow-y-auto px-6 py-5">
            {sections.map((section, index) => (
              <section key={`${section.heading}-${index}`} className="space-y-1.5">
                <h3 className="text-sm font-semibold text-foreground">
                  {section.heading}
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
