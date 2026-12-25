"use client";

import type { ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";

export interface MobileNavDrawerProps {
  title?: string;
  description?: string;
  triggerLabel?: string;
  triggerClassName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

/**
 * Accessible slide-over navigation drawer primitive built on @base-ui/react/dialog.
 * Provides focus trapping, Escape handling, backdrop dismiss, scroll lock, and focus return.
 * Used by the production website header (`WEB-FE-03`) and design-system showcase.
 */
export function MobileNavDrawer({
  title = "Navigation",
  description = "Browse website pages",
  triggerLabel = "Open navigation menu",
  triggerClassName,
  open,
  onOpenChange,
  children,
}: MobileNavDrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger
        aria-label={triggerLabel}
        className={cn(
          buttonVariants({ variant: "outline", size: "icon" }),
          "min-h-[44px] min-w-[44px]",
          triggerClassName
        )}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-[1px] transition-opacity duration-200 ease-out data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xs flex-col border-l border-border bg-background text-foreground shadow-lg transition-transform duration-200 ease-out data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full motion-reduce:transition-none">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <Dialog.Title className="text-base font-semibold tracking-tight">
                {title}
              </Dialog.Title>
              <Dialog.Description className="sr-only">
                {description}
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close navigation menu"
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "min-h-[44px] min-w-[44px]"
              )}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <nav aria-label={title} className="flex-1 overflow-y-auto p-4">
            {children}
          </nav>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
