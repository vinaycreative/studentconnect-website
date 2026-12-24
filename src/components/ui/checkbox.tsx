import type { ComponentPropsWithoutRef } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({
  className,
  ...props
}: Omit<ComponentPropsWithoutRef<"input">, "type">) {
  return (
    <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
      <input
        type="checkbox"
        className={cn(
          "peer h-5 w-5 cursor-pointer appearance-none rounded-[6px] border border-input bg-background transition-colors duration-150 ease-in-out checked:border-primary checked:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive motion-reduce:transition-none",
          className
        )}
        {...props}
      />
      <Check
        className="pointer-events-none absolute h-3.5 w-3.5 text-primary-foreground opacity-0 transition-opacity duration-150 peer-checked:opacity-100 motion-reduce:transition-none"
        strokeWidth={3}
        aria-hidden="true"
      />
    </span>
  );
}
