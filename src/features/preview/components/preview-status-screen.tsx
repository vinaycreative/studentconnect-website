import { LockKeyhole, ShieldAlert, AlertTriangle } from "lucide-react";
import { Container } from "@/components/common/container";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export type PreviewStatusVariant =
  | "unconfigured"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "service_error";

export interface PreviewStatusScreenProps {
  variant: PreviewStatusVariant;
}

const VARIANT_COPY: Record<
  PreviewStatusVariant,
  {
    badge: string;
    title: string;
    description: string;
    icon: "lock" | "shield" | "alert";
  }
> = {
  unconfigured: {
    badge: "Preview unavailable",
    title: "Secure preview session is not configured",
    description:
      "Draft website previews require a verified backend preview-session exchange. No draft content is exposed publicly.",
    icon: "lock",
  },
  unauthorized: {
    badge: "Authorization required",
    title: "Preview access denied",
    description:
      "A valid, unexpired preview authorization is required to view this draft website.",
    icon: "lock",
  },
  forbidden: {
    badge: "Access restricted",
    title: "You do not have permission to preview this website",
    description:
      "This preview is scoped to an authorized institute account with active website preview permissions.",
    icon: "shield",
  },
  not_found: {
    badge: "Not found",
    title: "Preview page not available",
    description:
      "The requested draft website or page could not be found in this preview context.",
    icon: "alert",
  },
  service_error: {
    badge: "Temporary issue",
    title: "Unable to load draft preview",
    description:
      "The preview service is temporarily unavailable. Please return to the CRM editor and try again shortly.",
    icon: "alert",
  },
};

/**
 * Neutral, tenant-safe status screen for denied, unconfigured, or failed
 * draft preview requests. Never exposes tokens, internal IDs, backend errors,
 * or falls back to published institute branding.
 */
export function PreviewStatusScreen({ variant }: PreviewStatusScreenProps) {
  const copy = VARIANT_COPY[variant];
  const Icon =
    copy.icon === "shield"
      ? ShieldAlert
      : copy.icon === "alert"
        ? AlertTriangle
        : LockKeyhole;

  return (
    <main
      className="flex min-h-screen items-center bg-muted/40 py-16"
      data-preview-status={variant}
    >
      <Container size="narrow" className="max-w-lg">
        <Card>
          <CardContent className="space-y-4 p-8 text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-muted text-foreground">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <Badge variant="muted">{copy.badge}</Badge>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {copy.title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {copy.description}
            </p>
          </CardContent>
        </Card>
      </Container>
    </main>
  );
}
