import Link from "next/link";
import { checkBackendHealth } from "@/lib/http";
import { cn } from "@/lib/utils";
import { Container } from "@/components/common/container";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const dynamic = "force-dynamic";

const bootstrapChecks = [
  { label: "Stage 1 — Project Understanding", value: "Completed" },
  { label: "Stage 2 — Project / Code Setup", value: "Completed" },
  { label: "Stage 3 — Design System", value: "Configured" },
  { label: "Caching Posture", value: "Explicit no-store" },
];

export default async function FoundationStatusPage() {
  const health = await checkBackendHealth();
  const showDevShowcase = process.env.NODE_ENV !== "production";

  return (
    <main className="flex min-h-screen items-center bg-surface-tinted py-12">
      <Container size="narrow">
        <Card>
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">Foundation Preview</Badge>
              <Badge variant="outline">Not a Production Institute Site</Badge>
            </div>
            <CardTitle className="text-2xl md:text-3xl">
              StudentConnect Website
            </CardTitle>
            <CardDescription className="text-base">
              Shared multi-tenant public website foundation. Production
              templates, hostname resolution, and institute pages will be built
              in upcoming feature stages.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <section aria-labelledby="backend-status-heading" className="space-y-2.5">
              <h2 id="backend-status-heading" className="text-sm font-semibold">
                Backend Connectivity
              </h2>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border bg-muted px-4 py-3 text-sm">
                <span className="font-medium">GET /health</span>
                {health.ok ? (
                  <Badge variant="success">
                    Connected ({health.latencyMs} ms)
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    Unavailable ({health.code})
                  </Badge>
                )}
              </div>
            </section>

            <Separator />

            <section aria-labelledby="bootstrap-checks-heading" className="space-y-2.5">
              <h2 id="bootstrap-checks-heading" className="text-sm font-semibold">
                Bootstrap Status
              </h2>
              <dl className="divide-y divide-border rounded-[var(--radius-control)] border border-border">
                {bootstrapChecks.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <dt className="text-muted-foreground">{item.label}</dt>
                    <dd className="font-medium">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </CardContent>

          {showDevShowcase ? (
            <CardFooter className="flex-wrap justify-between border-t border-border pt-6">
              <p className="text-xs text-muted-foreground">
                Development mode only — internal showcase is disabled in
                production.
              </p>
              <Link
                href="/design-system"
                className={cn(buttonVariants({ variant: "default" }))}
              >
                Open Design System Showcase
              </Link>
            </CardFooter>
          ) : null}
        </Card>
      </Container>
    </main>
  );
}
