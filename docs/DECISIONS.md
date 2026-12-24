# Decisions

This file records important product and technical decisions.

It is append-only. Never edit or delete an old decision.

## Rules

- Entries are sequential integers: [000], [001], [002].
- Never reuse a number.
- Never edit or delete historical decision entries.
- If a decision changes, create a new entry.
- Reference the previous decision in the new entry's Supersedes field.
- A decision referenced by a later valid superseding decision is considered superseded.
- Determine the effective decision from the complete decision history.
- Record Protected Changes and significant inferences that materially affect architecture, contracts, or scope.

## Entry Template

```text
## [NNN] — [Decision Title]

**Date:** [YYYY-MM-DD]

**Status:** Active

**Supersedes:** None

**Decision**

[What was decided.]

**Why**

[Why.]

**Rejected**

[What was considered and rejected, if meaningful.]

**Impact**

[Files, patterns, future constraints.]
```

## [001] — API Pattern Selection

**Date:** 2026-12-24

**Status:** Active

**Supersedes:** None

**Decision**

Use the existing separate StudentConnect Node.js + Express backend (`studentconnect-backend`, mounted under `/v1/public/websites`) as the sole data source and API boundary for `studentconnect-website`. Do not connect directly to Postgres/Supabase or build a duplicate CMS or enquiry backend.

**Why**

The website backend (`WEB-BE-01`–`WEB-BE-12`) and CRM website management modules are already implemented and enforce tenant isolation, publication snapshots, consent, asset revocation, domain resolution, rate limiting, and enquiry intake.

**Rejected**

- Direct Supabase/database access from Next.js.
- Duplicate Next.js API database layer or separate CMS/lead database.

**Impact**

- `ARCHITECTURE.md` Project-Specific Architecture updated.
- Feature API services under `src/features/` call `studentconnect-backend` via `src/lib/http.ts`.

## [002] — Single Shared Multi-Tenant App & Hostname Resolution

**Date:** 2026-12-24

**Status:** Active

**Supersedes:** None

**Decision**

Build one shared Next.js App Router application deployed to a single shared Vercel project serving all institutes via hostname-based tenant resolution (`GET /v1/public/websites/resolve?hostname=<normalized-host>`). Support `{slug}.studentconnect.com` (`*.studentconnect.com`) and verified custom domains. Redirect secondary hostnames only to the backend-returned `primary_hostname`. Unknown, unverified, unpublished, or unavailable hostnames fail closed with a generic 404. Never expose institute IDs in public URL paths.

**Why**

Matches StudentConnect's multi-tenant SaaS architecture and backend `WEB-BE-07` / `WEB-BE-08` guarantees. Prevents cross-tenant fallback, open redirects, and per-institute deployment overhead.

**Rejected**

- Separate Next.js application or Vercel deployment per institute.
- Path-based tenant routing exposing institute IDs or accepting caller-supplied slugs instead of hostname resolution.
- Fallback to a default/another institute's website on unknown hostnames.

**Impact**

- Every public request resolves hostname before fetching content.
- Canonical URLs, sitemap, and redirects derive exclusively from `effective_primary_hostname` / `primary_hostname`.

## [003] — Rendering, HTTP, State & Approved Foundation

**Date:** 2026-12-24

**Status:** Active

**Supersedes:** None

**Decision**

Use Next.js App Router Server Components and the native `fetch` API (`src/lib/http.ts`) by default. Use Client Components only where interaction requires them (enquiry forms, mobile nav, carousel, interactive filters). Install only needed supporting libraries (`lucide-react`, `zod`, `react-hook-form`, `@hookform/resolvers`, copy-in `shadcn/ui` primitives, built-in `next/font`, and revocation-safe image handling). Exclude Axios, TanStack Query, Zustand, Redux, `next-themes`, Prisma, direct Supabase client, additional databases, Redis, and separate CMS initially. Follow the existing `npm` package manager convention.

**Why**

Public institute websites are server-rendered, SEO-sensitive, read-mostly experiences with minimal client mutation (enquiry submission). Keeping the client bundle minimal improves Core Web Vitals and reduces unnecessary abstraction.

**Rejected**

- Dashboard-oriented stack (`axios`, TanStack Query, Zustand, `next-themes`).
- Premature optional infrastructure (Redis, ORM, CMS).

**Impact**

- Stage 2 (`Project / Code Setup`) installs only approved dependencies.
- Adding any excluded library later requires a Protected Change and a new decision entry.

## [004] — Conservative No-Store Caching & Safety-First Delivery

**Date:** 2026-12-24

**Status:** Active

**Supersedes:** None

**Decision**

Use conservative `no-store` caching across all public website resolution, content, SEO, sitemap, media, and enquiry requests initially. Do not enable shared/persistent ISR, CDN, or component caching across websites until tenant-keyed isolation and invalidation covering unpublication, suspension, entitlement loss, consent withdrawal, asset revocation, course ineligibility, and domain disconnection are formally verified.

**Why**

Backend `WEB-BE-08`, `WEB-BE-09`, and `WEB-BE-10` enforce live safety projections per request and return `Cache-Control: no-store, max-age=0`. Persistent caching (including Next.js 16.5 default `cacheComponents: true` / `partialPrefetching: true` or persistent `/_next/image` caching) risks serving revoked or cross-tenant data.

**Rejected**

- Shared static generation (SSG), unverified ISR, or persistent cross-tenant caches.

**Impact**

- `src/lib/http.ts` enforces `cache: 'no-store'` on backend requests.
- Stage 2 must review and align `next.config.ts` (`cacheComponents`, `partialPrefetching`, image optimization) with strict `no-store` isolation.

## [005] — Code-Managed Template Registry (`modern`)

**Date:** 2026-12-24

**Status:** Active

**Supersedes:** None

**Decision**

Implement one initial production-quality website template matching the actual backend identifier `modern` (`modernTemplate` in `website-configuration.schema.ts`), structured via regular React components and a simple template selection registry under `src/templates/` so future templates can be added without separate deployments. Support the 10 approved homepage sections (`hero`, `institute_highlights`, `about`, `featured_courses`, `why_choose_us`, `faculty_showcase`, `achievements`, `testimonials`, `branches`, `admission_enquiry`) with header and footer separated from page sections.

**Why**

Aligns 1:1 with the implemented backend configuration schema v2 and avoids over-engineering a builder/plugin platform.

**Rejected**

- Dynamic plugin architecture, custom HTML/CSS/JS editors, or drag-and-drop website builder.
- Inventing placeholder template identifiers that do not match the backend.

**Impact**

- Public templates live in `src/templates/` and consume strictly typed published section projections.
- Fixed page routes match backend page enablement; disabled pages return 404.

## [006] — Public Branding & Appearance Strategy (No Theme Switcher)

**Date:** 2026-12-24

**Status:** Active

**Supersedes:** None

**Decision**

Use a public website layout (header, navigation, content sections, footer) with semantic CSS design tokens populated from validated backend branding and appearance configuration (`display_name`, `logo_url`, `favicon_url`, `primary_color`, `secondary_color`, `font` registry: `modern-sans` / `classic-serif` / `geometric-sans`, `option`: `clean` / `warm` / `bold`). Do not introduce a dashboard sidebar or mandatory Light/Dark/System theme switching.

**Why**

Institute websites are brand-driven public marketing pages governed by each institute's CRM appearance configuration, not internal admin tools.

**Rejected**

- Dashboard shell/sidebar.
- Mandatory Light/Dark/System toggle via `next-themes`.
- Arbitrary user-supplied font URLs or raw CSS injection.

**Impact**

- `docs/DESIGN.md` will formalize token mappings, contrast fallbacks, font registry, and showcase in Stage 3 (`Design System`).

## [007] — Controlled Media & Existing Enquiry Domain Integration

**Date:** 2026-12-24

**Status:** Active

**Supersedes:** None

**Decision**

Render public website images exclusively from the backend controlled media endpoint (`/v1/public/websites/:slug/assets/:assetId`) with no direct Supabase Storage access or signed private URLs. Submit public admission enquiries exclusively to `POST /v1/public/websites/:slug/enquiries` (which feeds the existing CRM `student_enquiries` domain), enforcing the backend's actual contract (including required `phone`, explicit `contact_allowed` and `privacy_acknowledged`, published non-empty privacy policy, attribution, idempotency, and honeypot). Direct phone, email, and WhatsApp links are navigation/contact actions and must not automatically create enquiries.

**Why**

Maintains strict privacy/consent enforcement for media and avoids creating a shadow lead management system. Note: actual backend schema (`websitePublicEnquirySchema`) requires `phone`, superseding a stale note in `studentconnect-crm/docs/STATE.md` that described phone as optional.

**Rejected**

- Direct Supabase Storage URLs or private academic file routes.
- Separate lead database or automatic enquiry creation on WhatsApp/phone/email clicks.

**Impact**

- `src/features/enquiries/` integrates strictly with `POST /v1/public/websites/:slug/enquiries`.
- Proxy vs CORS and rate-limit IP forwarding strategy must be finalized before `WEB-FE-06`.
