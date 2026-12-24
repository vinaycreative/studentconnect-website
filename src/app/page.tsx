import { checkBackendHealth } from "@/lib/http";

export const dynamic = "force-dynamic";

const foundationChecks = [
  { label: "Framework", value: "Next.js App Router (Server Components default)" },
  { label: "Language & Styling", value: "TypeScript (strict) + Tailwind CSS v4" },
  { label: "Caching Posture", value: "Explicit no-store (tenant-safe default)" },
  { label: "Design System", value: "Pending BOOT-03 — Design System" },
];

export default async function FoundationStatusPage() {
  const health = await checkBackendHealth();

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <div className="rounded-lg border border-border bg-background p-8">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Temporary Foundation Screen · BOOT-02
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          StudentConnect Website
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Shared multi-tenant public website application foundation. Production
          design tokens, templates, hostname resolution, and public pages are
          intentionally not implemented yet.
        </p>

        <section className="mt-8" aria-labelledby="backend-status-heading">
          <h2 id="backend-status-heading" className="text-sm font-medium">
            Backend Connectivity
          </h2>
          <div className="mt-3 flex items-center justify-between gap-4 rounded-md border border-border bg-muted px-4 py-3 text-sm">
            <span className="font-medium">GET /health</span>
            {health.ok ? (
              <span className="font-medium text-green-700">
                Connected ({health.latencyMs} ms)
              </span>
            ) : (
              <span className="font-medium text-red-700">
                Unavailable ({health.code})
              </span>
            )}
          </div>
          {!health.ok ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Ensure BACKEND_API_BASE_URL is set in .env.local and the
              StudentConnect backend is running.
            </p>
          ) : null}
        </section>

        <section className="mt-8" aria-labelledby="foundation-checks-heading">
          <h2 id="foundation-checks-heading" className="text-sm font-medium">
            Foundation Configuration
          </h2>
          <dl className="mt-3 divide-y divide-border rounded-md border border-border">
            {foundationChecks.map((item) => (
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
      </div>
    </main>
  );
}
