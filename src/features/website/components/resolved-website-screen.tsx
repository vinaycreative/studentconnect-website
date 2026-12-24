import { CheckCircle2 } from "lucide-react";
import { Container } from "@/components/common/container";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { ResolvedWebsiteContext } from "../types";

export interface ResolvedWebsiteScreenProps {
  website: ResolvedWebsiteContext;
}

/**
 * Minimal temporary confirmation screen rendered after successful hostname
 * resolution prior to production template development (WEB-FE-03).
 * Displays only safe public resolver fields with no internal IDs or raw payloads.
 */
export function ResolvedWebsiteScreen({ website }: ResolvedWebsiteScreenProps) {
  const details = [
    { label: "Website Identifier", value: website.slug },
    { label: "Requested Hostname", value: website.requestedHostname },
    { label: "Primary Hostname", value: website.primaryHostname },
    { label: "Availability", value: "Available" },
  ];

  return (
    <main className="flex min-h-screen items-center bg-surface-tinted py-12">
      <Container size="narrow" className="max-w-2xl">
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Website Resolved
              </Badge>
              <Badge variant="outline">Temporary Verification View</Badge>
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-[var(--heading-weight)] tracking-tight md:text-3xl">
                This website is connected
              </h1>
              <CardDescription className="text-base">
                The requested domain resolved to an available public website.
                The full website template will be rendered here in a subsequent
                release.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            <Separator />
            <dl className="divide-y divide-border rounded-[var(--radius-control)] border border-border">
              {details.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <dt className="shrink-0 text-muted-foreground">
                    {item.label}
                  </dt>
                  <dd className="break-all font-medium sm:text-right">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </Container>
    </main>
  );
}
