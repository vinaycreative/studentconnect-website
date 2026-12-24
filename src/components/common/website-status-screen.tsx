import type { ReactNode } from "react";
import { AlertTriangle, Globe, SearchX } from "lucide-react";
import { Container } from "./container";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export type WebsiteStatusVariant =
  | "not_found"
  | "unavailable"
  | "service_error";

export interface WebsiteStatusScreenProps {
  variant: WebsiteStatusVariant;
  action?: ReactNode;
}

const STATUS_CONTENT: Record<
  WebsiteStatusVariant,
  {
    code: string;
    badgeLabel: string;
    badgeVariant: "muted" | "warning" | "destructive";
    title: string;
    description: string;
    detail: string;
  }
> = {
  not_found: {
    code: "404",
    badgeLabel: "Not Found",
    badgeVariant: "muted",
    title: "Website not found",
    description: "The requested website or page could not be found.",
    detail:
      "Please check the web address for typos. This website may also be unpublished or unavailable at this time.",
  },
  unavailable: {
    code: "Unavailable",
    badgeLabel: "Temporarily Unavailable",
    badgeVariant: "warning",
    title: "Website currently unavailable",
    description: "This website is not available right now.",
    detail:
      "Please check back later or contact the website administrator directly.",
  },
  service_error: {
    code: "Service Error",
    badgeLabel: "Temporary Error",
    badgeVariant: "destructive",
    title: "Temporary service error",
    description: "We are unable to load this website right now.",
    detail: "Please wait a moment and try again.",
  },
};

function StatusIcon({ variant }: { variant: WebsiteStatusVariant }) {
  const className = "h-5 w-5 text-muted-foreground";
  if (variant === "not_found") {
    return <SearchX className={className} aria-hidden="true" />;
  }
  if (variant === "unavailable") {
    return <Globe className={className} aria-hidden="true" />;
  }
  return <AlertTriangle className={className} aria-hidden="true" />;
}

export function WebsiteStatusScreen({
  variant,
  action,
}: WebsiteStatusScreenProps) {
  const content = STATUS_CONTENT[variant];

  return (
    <main className="flex min-h-screen items-center bg-surface-tinted py-12">
      <Container size="narrow" className="max-w-xl">
        <Card role="status" aria-live="polite">
          <CardHeader className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-border bg-muted">
                <StatusIcon variant={variant} />
              </div>
              <Badge variant={content.badgeVariant}>
                {content.badgeLabel}
              </Badge>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {content.code}
              </p>
              <h1 className="text-2xl font-[var(--heading-weight)] tracking-tight md:text-3xl">
                {content.title}
              </h1>
              <CardDescription className="text-base">
                {content.description}
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {content.detail}
            </p>
          </CardContent>

          {action ? (
            <CardFooter className="border-t border-border pt-6">
              {action}
            </CardFooter>
          ) : null}
        </Card>
      </Container>
    </main>
  );
}
