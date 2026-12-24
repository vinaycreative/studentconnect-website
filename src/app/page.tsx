import { Container } from "@/components/common/container";
import { WebsiteStatusScreen } from "@/components/common/website-status-screen";
import { Badge } from "@/components/ui/badge";
import {
  resolvePublicWebsiteShell,
  type RouteSearchParams,
} from "@/features/website";
import {
  isSupportedTemplate,
  WebsiteTemplateShell,
} from "@/templates/registry";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<RouteSearchParams>;
}) {
  const result = await resolvePublicWebsiteShell({
    pathname: "/",
    searchParams: await searchParams,
  });

  if (result.status !== "ready" || !isSupportedTemplate(result.config.template)) {
    return <WebsiteStatusScreen variant="unavailable" />;
  }

  return (
    <WebsiteTemplateShell config={result.config} currentPage="home">
      <section className="w-full bg-surface-tinted py-16 md:py-24">
        <Container size="narrow" className="max-w-2xl text-center">
          <div className="space-y-4">
            <Badge variant="outline">Template Layout Preview</Badge>
            <h1 className="text-3xl font-[var(--heading-weight)] tracking-tight md:text-4xl">
              {result.config.branding.display_name}
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
              The shared website template, branding, header, navigation, and
              footer are active. Published page sections will appear here in the
              next release.
            </p>
          </div>
        </Container>
      </section>
    </WebsiteTemplateShell>
  );
}
