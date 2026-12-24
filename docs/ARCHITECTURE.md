# Architecture

This file is the single source of truth for the technical stack and boundaries.

## Standard Foundation

The following standards define the default technical foundation.

Project Understanding must establish the actual project requirements before dependencies are installed.

| Area           | Standard                                  | Requirement                    |
| -------------- | ----------------------------------------- | ------------------------------ |
| Framework      | Next.js (App Router)                      | Required                       |
| Language       | TypeScript                                | Required                       |
| Routing        | Next.js App Router                        | Required                       |
| Styling engine | Tailwind CSS v4                           | Required                       |
| UI Components  | shadcn/ui                                 | As needed                      |
| Theme          | next-themes + semantic CSS variables      | Project-specific               |
| Icons          | lucide-react                              | As needed                      |
| Fonts          | next/font                                 | Default                        |
| Images         | next/image                                | Where appropriate              |
| HTTP           | Native Fetch or Axios via lib/http.ts     | Project-specific               |
| Server state   | Server Components / TanStack Query v5     | Project-specific               |
| Client state   | React state / Zustand                     | Project-specific               |
| Validation     | Zod                                       | At relevant runtime boundaries |
| Forms          | React Hook Form + Zod                     | As needed                      |
| Toasts         | shadcn/ui Sonner                          | As needed                      |
| Dates          | date-fns                                  | As needed                      |
| API pattern    | Next.js Route Handlers / Separate backend | Project-specific               |

The Standard Foundation defines available defaults, not a mandatory dependency installation list.

During Project Understanding, determine:

- Application type and rendering strategy.
- HTTP client strategy.
- Server and client state requirements.
- Theme requirements.
- Authentication requirements.
- Required external services.
- Required foundation dependencies.

Record the approved choices under Project-Specific Architecture.

Install only dependencies required by the approved architecture.

Do not hardcode package versions in this master template. Resolve compatible versions against the project's Next.js version.

## Data Flow

Choose the data flow according to the approved application architecture.

### Server-rendered data flow

```text
Route / Server Component
      ↓
Feature API Service
      ↓
Server-side HTTP Client
      ↓
Backend API
      ↓
Rendered Response
```

Use this pattern for server-rendered pages, public websites, SEO-sensitive content and other server-side data requirements.

### Client-side data flow

```text
Page / Client Component
      ↓
Feature Hook
      ↓
TanStack Query (when required)
      ↓
Feature API Service
      ↓
lib/http.ts
      ↓
Backend API
```

Use this pattern for interactive applications requiring client-side server state, mutations, refetching and synchronization.

### Rules

- Prefer Server Components unless client-side interaction is required.
- Use the approved HTTP client through shared infrastructure.
- Keep feature-specific API operations inside the relevant feature.
- Do not introduce client-side state management for server-rendered data without a documented requirement.
- Do not expose server-only credentials or private configuration to client components.
- Define caching and revalidation according to project requirements.
- Do not duplicate backend business logic in frontend components.

Pages and components must never call Axios directly.

## Server-Side Data Flow

When API-backed server logic exists, use this boundary unless the project-specific architecture explicitly defines another pattern:

```text
API Route / Controller
      ↓
Authentication / Authorization
      ↓
Request Validation
      ↓
Service / Use Case
      ↓
Repository / Data Access
      ↓
Database / External Service
```

Keep route/controller code thin. Put reusable or materially complex business rules in service/use-case code.

## State Ownership

```text
Server Components / Server-side fetching
→ Server-rendered API data

React state
→ Local component state

URL parameters
→ Shareable navigation, filters and search state

Zustand (when required)
→ Shared client/application state

TanStack Query (when required)
→ Client-side server/API state

localStorage / sessionStorage
→ Persistent non-sensitive client data

HTTP-only cookies / server session
→ Sensitive credentials, tokens and authentication state
```

Use the simplest state mechanism that satisfies the requirement.

Do not install Zustand or TanStack Query unless the approved architecture requires them.

Do not duplicate server state in client stores without a documented reason.

Keep server-only data and credentials outside client-side state.

Do not duplicate server state in Zustand without a documented reason.

## Styling & Theme

Tailwind CSS v4 is the default styling system.
Use shadcn/ui for relevant reusable UI primitives.
Use semantic design tokens rather than hardcoded presentation values.
The theme strategy is project-specific and may include:

- Light-only theme.
- Dark-only theme.
- Light / Dark / System switching.
- Configurable branding.
- Template-defined appearance.

Use next-themes only when runtime theme switching is required.

The approved theme strategy must be documented in DESIGN.md.

Project-specific branding values may populate validated semantic design tokens.

Do not introduce theme switching when the product does not require it.

## UI Defaults

- Use shadcn/ui for relevant common primitives.
- components/ui/ contains shadcn/ui primitives.
- components/common/ contains reusable custom UI.
- Use Lucide React when icons are required.
- Use Next.js Image where compatible with image delivery, caching and security requirements.
- Use Sonner when toast notifications are required.
- Use Server Components by default.
- Introduce Client Components only where interaction or browser APIs require them.
- Follow the approved project-specific design system.

## Forms & Validation

Use native form handling or React Hook Form according to form complexity and approved project architecture.
Use Zod for relevant form validation and runtime data boundaries.
Do not introduce form libraries when native form handling satisfies the requirements.
Server-side validation remains authoritative.

## Project Structure

The following structure is a reference, not a mandatory directory checklist.
Create files and directories only when required by the approved project architecture.
Hooks, stores, query-client configuration and other optional infrastructure must not be created unless needed.
Project-specific folders such as templates/, layouts/ or server/ may be introduced when justified and approved.
Do not create empty modules for future functionality.

```text
src/
├── app/
├── features/
│   └── <feature-name>/
│       ├── api.ts
│       ├── components/
│       ├── hooks/
│       ├── store.ts
│       ├── schema.ts
│       ├── types.ts
│       └── index.ts
├── components/
│   ├── ui/
│   └── common/
├── lib/
│   ├── http.ts
│   ├── query-client.ts
│   ├── env.ts
│   └── utils.ts
├── store/
├── hooks/
├── types/
└── styles/

design/
├── system/
└── screens/

docs/
├── DESIGN.md
└── ...
```

## Boundaries

- `app/` contains routes and thin page composition.
- Feature business logic belongs in `features/<feature-name>/`.
- Feature components are private.
- Feature API calls live in `api.ts`.
- `lib/` contains infrastructure.
- `components/ui/` contains shadcn/ui primitives.
- `components/common/` contains custom shared UI.

## Project-Specific Architecture

> Populated during BOOT-01 — Project Understanding (2026-12-24). Pending approval gate before Stage 2 (`Project / Code Setup`).

### Application Type

**Public Website** — Single shared multi-tenant Next.js App Router application serving public-facing websites for all StudentConnect institutes from one deployment (future secondary mode: authenticated CRM preview renderer in `WEB-FE-08`).

### Rendering Strategy

- **Server Components and server-side data fetching by default** for hostname resolution, global shell/branding, pages, courses, course details, SEO metadata, `/sitemap.xml`, and `/robots.txt`.
- **Client Components only where interaction requires them** (e.g., admission enquiry forms, mobile navigation drawer, testimonials carousel, interactive course catalog search/branch filter controls where needed).
- Every public request is **tenant-scoped and dynamic** (`no-store`) based on the normalized incoming hostname resolved through the backend—never hardcoded to a single tenant and never exposing institute IDs in public URL paths.
- Canonical redirects occur only when `redirect_required: true` from the backend resolver, redirecting solely to the trusted backend-returned `primary_hostname` (never arbitrary user-supplied hosts).

### Approved Foundation

**Already present in repo (Next.js scaffold):**
- Next.js `16.5.3` (App Router, Turbopack)
- React `19.3.1` / `react-dom` `19.3.1`
- TypeScript `^5`
- Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- ESLint `^10` (`eslint-config-next` `16.5.3`)
- Package manager: `npm` (`package-lock.json`), matching `studentconnect-backend` and `studentconnect-crm`.

- **Already installed & active (`BOOT-02` + `BOOT-03`):**
  - `zod` (`^4.6.7`) — runtime validation of env config, branding appearance, and backend response envelopes (matches `studentconnect-backend` and `studentconnect-crm`).
  - `lucide-react` — icons (matches CRM ecosystem).
  - `class-variance-authority`, `clsx`, `tailwind-merge` — variant styling & `cn()` helper for UI primitives.
  - `@base-ui/react` — accessible dialog/focus-trap primitive for `MobileNavDrawer` (matches CRM ecosystem).
  - `next/font` — built into Next.js; approved font registry (`modern-sans`, `classic-serif`, `geometric-sans`), with non-default fonts set to `preload: false`.
- **Approved to add when first required (feature work):**
  - `next/image` — built into Next.js, **subject to media revocation/no-store requirements** (currently configured with `images: { unoptimized: true }` in `next.config.ts`).
  - `react-hook-form` (+ `@hookform/resolvers`) — admission enquiry forms when implemented (`WEB-FE-06`).

**Explicitly NOT required initially (do not install without approved decision):**
- Axios
- TanStack Query
- Zustand
- Redux
- `next-themes`
- Prisma
- Direct Supabase client (`@supabase/supabase-js`)
- Additional database or Redis
- Separate CMS

### HTTP Strategy

- **Native `fetch` API** wrapped in a thin shared helper at `src/lib/http.ts`.
- All requests to `studentconnect-backend` use explicit `cache: 'no-store'` (no implicit Next.js Data Cache reuse across tenants or past revocation).
- **Server-side:** `fetch` calls the backend base URL from server-only environment configuration (never leaked to client bundles). Handles `{ data: ... }` and `{ error: { code, message, details? } }` envelopes uniformly and normalizes errors cleanly (generic 404 for unknown/unavailable websites).
- **Client-side (enquiry submissions):** To avoid listing every customer custom domain in backend `CORS_ORIGINS`, enquiry submissions should be evaluated as a same-origin Next.js Server Action / Route Handler proxy to `POST /v1/public/websites/:slug/enquiries` (open decision: client IP forwarding for backend rate limits—see `STATE.md` Blockers & Open Decisions).

### State Management

- **Server Components / server-side fetching:** all published website configuration, pages, courses, faculty, branches, achievements, testimonials, SEO metadata, and sitemap data.
- **URL search parameters:** public course catalog search/branch filter/pagination state (`search`, `branch_code`, `limit`, `offset`) where applicable.
- **React local state:** mobile navigation menu, enquiry form UI state, carousel active slide, dialogs/sheets.
- **No global client store (no Zustand/Redux) and no TanStack Query.**

### Theme Strategy

- **Configurable Branding (Template-defined appearance)** — public website layout (header, navigation, content sections, footer), no dashboard sidebar, and **no mandatory Light/Dark/System theme switching**.
- Backend `appearance` supplies validated semantic CSS variables:
  - `primary_color` / `secondary_color` (6-digit hex; defaults `#1f4b99` / `#f0a23b`)
  - `font`: `'modern-sans' | 'classic-serif' | 'geometric-sans'`
  - `option`: `'clean' | 'warm' | 'bold'`
- Detailed semantic token mapping, contrast safeguards, and component showcase are deferred to **Stage 3 (`Design System`)** in `docs/DESIGN.md`.

### Caching Strategy

- **Conservative `no-store` initially across all public data and media.**
- Backend explicitly returns `Cache-Control: no-store, max-age=0` on content, sitemap, course, media, and enquiry routes to guarantee immediate enforcement of unpublication, suspension, entitlement loss, consent withdrawal, asset revocation, course ineligibility, and domain disconnection.
- *Verified backend note:* `GET /v1/public/websites/resolve` currently omits an explicit `Cache-Control: no-store` header in `website-domains.routes.ts`; this frontend must still pass `cache: 'no-store'` on resolution fetches.
- **Implemented in Stage 2 (`BOOT-02`):** `next.config.ts` disables `cacheComponents` (`false`) and `partialPrefetching` (`false`), disables `poweredByHeader`, and sets `images: { unoptimized: true }` so Next.js does not persist component or optimized-image caches across tenants or past revocation.
- **Media caching constraint:** `GET /v1/public/websites/:slug/assets/:assetId` is `no-store` for live revocation. Do not route revoked-eligible images through persistent `/_next/image` disk/CDN caches without a verified invalidation mechanism.
- Persistent/ISR caching may only be introduced later via an approved Architectural Change with proven tenant-keyed isolation and invalidation coverage.

### Deployment Strategy

- **Single shared Vercel project** serving all institutes.
- Wildcard namespace: `*.studentconnect.com` (`{slug}.studentconnect.com` default hostname).
- Verified custom domains attached to the same Vercel project via the backend's Vercel integration (`WEB-BE-07`).
- Root, `www`, `crm`, `student`, `api`, mail, and service records remain separate and intact.
- **Deployment prerequisite note (`WEB-BE-12`):** Production Vercel project association, `*.studentconnect.com` wildcard DNS/TLS, and backend `VERCEL_API_TOKEN` / `VERCEL_TEAM_ID` / `VERCEL_WEBSITE_PROJECT_ID` are unverified until `WEB-FE-09`.

### API pattern

**Separate Node.js + Express backend (`studentconnect-backend`)** mounted under `/v1`. No duplicate CMS, lead DB, or direct Supabase access in this repo.

### Feature folders

**Current active foundation (`BOOT-02` + `BOOT-03`) creates `src/app/`, `src/components/` (`common/`, `ui/`, `design-system/`), and `src/lib/`. Target layout as features are added:**

```text
src/
├── app/                   # Public routes (/, /about, /courses, /courses/[slug], /faculty, /achievements, /contact, /sitemap.xml, /robots.txt), layouts, error/not-found
├── features/
│   ├── website/           # Hostname resolution, global config/page/course/sitemap API services, Zod schemas, types
│   └── enquiries/         # Public enquiry schema, submission handler, form component, direct contact helpers
├── templates/             # Code-managed template registry & `modern` template (header, footer, page layouts, 10 sections)
├── components/            # Shared website components & shadcn/ui primitives (created only as needed)
├── lib/                   # http.ts, env.ts, utils.ts
└── types/                 # Shared types where necessary
```

Create directories only when functionality requires them. Do not create empty placeholder modules.

### External services

- **StudentConnect Backend (`studentconnect-backend`)** — sole upstream API for hostname resolution, published website config/content, controlled media delivery, JSON sitemap inventory, resolved SEO metadata, and admission enquiry intake.
- **No direct connection to Supabase, Vercel API, SMTP, or Redis** from `studentconnect-website`.

### Authentication

- **Public website routes:** Unauthenticated (public read + rate-limited anonymous enquiry submission).
- **CRM Preview (`WEB-FE-08`):** Must be authenticated, institute-scoped, `private, no-store`, and `X-Robots-Tag: noindex, nofollow, noarchive`. Currently the backend only exposes institute-bearer-authenticated `GET /v1/institutes/:instituteId/website/preview` (used by CRM) with no cross-origin preview token endpoint. The preview auth mechanism must be designed and approved before implementing `WEB-FE-08`.

### API notes

Verified directly from `studentconnect-backend` source (`src/app.ts`, `src/modules/websites/public-website.routes.ts`, `src/modules/websites/public-website.service.ts`, `src/modules/websites/website-domains.routes.ts`, `src/modules/websites/website-configuration.schema.ts`, `src/modules/websites/website-enquiries.schema.ts`).

**8 implemented public endpoints (under `/v1/public/websites`):**

| Method | Path | Purpose | Rate limit / notes |
| ------ | ---- | ------- | ------------------ |
| `GET` | `/resolve?hostname=<host>` | Resolve normalized exact default/custom hostname → `{ slug, requested_hostname, primary_hostname, redirect_required }` | 120/min/IP; query param only (never `Host`/forwarded headers); generic 404 on unknown/unavailable |
| `GET` | `/:slug` | Published global shell, branding, appearance, header, nav, footer, contact, `lead_generation`, `privacy`, `seo`, `effective_primary_hostname`, `content_revision`, `template` | 120/min/IP; `no-store` |
| `GET` | `/:slug/sitemap` | JSON inventory `{ hostname, indexing_enabled, urls: [{ loc }] }` (no `lastmod`; empty `urls` when indexing disabled) | 120/min/IP; `no-store` |
| `GET` | `/:slug/pages/:page` | Published enabled page (`home`, `about`, `courses`, `faculty`, `achievements`, `contact`) with `title`, `seo`, and ordered enabled `sections` | 120/min/IP; `no-store`; 404 `PUBLIC_PAGE_NOT_FOUND` |
| `GET` | `/:slug/courses` | Paginated published courses (`limit` 1–50 default 20, `offset` 0–100000 default 0, `search` max 100, `branch_code` 2–40) | 120/min/IP; `no-store`; requires `courses` page enabled |
| `GET` | `/:slug/courses/:courseSlug` | Course detail wrapped as `{ data: { course } }` with resolved `seo` & `enquiry_reference` | 120/min/IP; `no-store`; requires `courses` + `course_details` enabled |
| `GET` | `/:slug/assets/:assetId` | Controlled image proxy (JPEG/PNG/WebP, max 10 MiB) returning raw bytes with `Content-Type`, `nosniff`, `inline`, `noindex`, `no-store` | 60/min/IP; 404 `PUBLIC_ASSET_NOT_FOUND` |
| `POST` | `/:slug/enquiries` | Public enquiry intake into `student_enquiries`. Returns `201` (or `200` replay) `{ data: { accepted: true, message, replayed } }` | 30/min/IP & 15/min/site+IP; 32 KiB max; requires `lead_generation.enabled` & nonempty `privacy.sections`; **requires `phone`**, `student_name`, `consent.contact_allowed: true`, `consent.privacy_acknowledged: true`; optional `email`, `course_slug`, `branch_ref`, `message`, `attribution`, `idempotency_key` (or `Idempotency-Key` header), `honeypot` |

**Verified backend template & configuration identifiers (`modernTemplate`, schema v2 / snapshot v1):**
- Template ID: `'modern'`
- Fonts: `'modern-sans' | 'classic-serif' | 'geometric-sans'`
- Appearance options: `'clean' | 'warm' | 'bold'`
- Header layouts: `'standard' | 'centered' | 'compact'`
- Footer layouts: `'standard' | 'columns' | 'minimal'`
- Fixed pages (7): `'home' | 'about' | 'courses' | 'course_details' | 'faculty' | 'achievements' | 'contact'`
- Navigable pages (6): `'home' | 'about' | 'courses' | 'faculty' | 'achievements' | 'contact'`
- Sections (10): `'hero' | 'institute_highlights' | 'about' | 'featured_courses' | 'why_choose_us' | 'faculty_showcase' | 'achievements' | 'testimonials' | 'branches' | 'admission_enquiry'`
- Section layouts: `'standard' | 'split' | 'centered' | 'cards' | 'minimal'`
- Hero CTA actions: `'contact' | 'courses' | 'enquiry'`
- Testimonial presentations: `'cards' | 'quotes' | 'carousel'`
- Admission enquiry presentations: `'button' | 'compact' | 'full'`
- Highlight icons: `'experience' | 'students' | 'awards' | 'faculty' | 'branches' | 'custom'`
- Social platforms: `'facebook' | 'instagram' | 'youtube' | 'linkedin'`
- Media URL format returned by backend: relative path `/v1/public/websites/:slug/assets/:assetId` (must be resolved against backend origin or proxied safely)
- CORS note: Backend applies `CORS_ORIGINS` with `credentials: false` on `/v1/public/websites` (empty by default).

### Persistence

`None` — This application has no local database, ORM, session store, or persistent cache. All persistent state lives in `studentconnect-backend`.

### Server Boundaries

- **All business logic, authorization, tenant isolation, publication snapshots, safety checks, rate limiting, spam/duplicate detection, and persistence:** `studentconnect-backend`.
- **Server-side responsibilities in `studentconnect-website`:** Hostname extraction & normalization, backend API fetching with `no-store`, canonical redirects to backend-returned primary hostname, SSR/metadata/canonical/OG/JSON-LD generation, `/sitemap.xml` & `/robots.txt` rendering, generic 404/error handling without leaking internal reasons, and any approved server proxy for media/enquiries.
- **Client-side responsibilities in `studentconnect-website`:** Interactive UI state, client-side form UX validation (supplementary to authoritative backend Zod/DB validation), direct `tel:` / `mailto:` / `wa.me` links (no automatic enquiry creation).

## Architectural Decisions

Important choices are recorded in `DECISIONS.md`.

Do not silently change this architecture.
