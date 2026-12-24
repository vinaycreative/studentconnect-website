import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

export interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  size?: "default" | "narrow" | "wide";
}

const sizeClasses: Record<NonNullable<ContainerProps["size"]>, string> = {
  narrow: "max-w-4xl",
  default: "max-w-7xl",
  wide: "max-w-[90rem]",
};

export function Container({
  className,
  size = "default",
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 md:px-8",
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}
