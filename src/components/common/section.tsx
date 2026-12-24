import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";
import { Container, type ContainerProps } from "./container";

export interface SectionProps extends ComponentPropsWithoutRef<"section"> {
  tone?: "default" | "muted" | "tinted" | "primary";
  spacing?: "compact" | "default" | "spacious";
  containerSize?: ContainerProps["size"];
  containerClassName?: string;
}

const toneClasses: Record<NonNullable<SectionProps["tone"]>, string> = {
  default: "bg-background text-foreground",
  muted: "bg-muted text-foreground",
  tinted: "bg-surface-tinted text-foreground",
  primary: "bg-primary text-primary-foreground",
};

const spacingClasses: Record<NonNullable<SectionProps["spacing"]>, string> = {
  compact: "py-10 md:py-12",
  default: "py-12 md:py-16 lg:py-20",
  spacious: "py-16 md:py-20 lg:py-24",
};

export function Section({
  tone = "default",
  spacing = "default",
  containerSize = "default",
  containerClassName,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn("w-full", toneClasses[tone], spacingClasses[spacing], className)}
      {...props}
    >
      <Container size={containerSize} className={containerClassName}>
        {children}
      </Container>
    </section>
  );
}

export interface SectionHeadingProps extends ComponentPropsWithoutRef<"div"> {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  as: HeadingTag = "h2",
  className,
  ...props
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "space-y-2.5",
        align === "center" && "mx-auto max-w-2xl text-center",
        align === "left" && "max-w-2xl",
        className
      )}
      {...props}
    >
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag className="text-2xl font-[var(--heading-weight)] tracking-tight md:text-3xl lg:text-4xl">
        {title}
      </HeadingTag>
      {description ? (
        <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export interface ResponsiveGridProps extends ComponentPropsWithoutRef<"div"> {
  columns?: 2 | 3 | 4;
}

const columnClasses: Record<NonNullable<ResponsiveGridProps["columns"]>, string> = {
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export function ResponsiveGrid({
  columns = 3,
  className,
  ...props
}: ResponsiveGridProps) {
  return (
    <div
      className={cn("grid gap-6", columnClasses[columns], className)}
      {...props}
    />
  );
}
