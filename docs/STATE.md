# Project State

**This is a snapshot of NOW, not project history. Keep it short.**

> `STATE.md` is a navigation snapshot. Validate it against the actual repository before consequential work. It does not override code, approved decisions, or architecture documentation.

## Workflow Status

- **Foundation:** READY (`BOOT-02` complete and verified)
- **Architecture:** READY (`docs/ARCHITECTURE.md` & `docs/DECISIONS.md` `[001]`–`[007]`)
- **Design System:** READY (`BOOT-03` complete; automated, build, prod 404 guard, dev showcase, and font preload verified; interactive Chrome check blocked by missing `DevToolsActivePort`)
- **Bootstrap Status:** **PROJECT READY** *(interactive visual spot-check of `http://localhost:3002/design-system` recommended in browser)*
- **Current Task:** WEB-FE-10 — Final Website Integration & Security Verification (local gates passed; conditional readiness)
- **Base Branch:** `features/website` (`main`, `dev`, and `setup` branches also exist)
- **Active Branch:** `feature/web-fe-10-final-integration-verification`
- **Current Phase:** Final verification complete — application conditionally ready; live tenant, preview-session, and deployment checks remain blocked by external dependencies
- **Human Approval Required:** YES (Vercel project creation, `*.studentconnect.com` DNS/nameserver changes, production deployment promotion, and `WEB-FE-08` backend preview-session contract)
- **Blocked:** PARTIAL — live deployment/TLS/wildcard DNS/custom-domain and multi-institute lifecycle checks require Vercel/DNS access and isolated published test institutes; `WEB-FE-08` / WEB-CRM-11 preview requires backend preview-session exchange and draft-asset streaming

## Foundation

**Status:** Ready

Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `^5` (`strict: true`, `@/* -> ./src/*`, `allowImportingTsExtensions: true`), Tailwind CSS `4.3.3`, ESLint `^10`, `zod@^4.6.7`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `@base-ui/react`. Server-only `src/lib/env.ts` & `src/lib/http.ts` (`cache: 'no-store'`), runtime branding/WCAG contrast engine (`src/lib/branding.ts`), lazy-preloaded font registry (`src/lib/fonts.ts`), layout primitives (`src/components/common/*`), 11 UI primitives (`src/components/ui/*`), temporary foundation preview (`src/app/page.tsx`), generic `src/app/not-found.tsx`, and dev-only showcase (`src/app/design-system/page.tsx`, returns `404` in production).

## What's Done / In Progress / Next

| Feature / Stage | Status | Branch | Doc | Note |
| --- | --- | --- | --- | --- |
| BOOT-01 — Project Understanding | Completed | `setup` | `docs/PROJECT.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` | Populated from prompt + verified `studentconnect-backend` & `studentconnect-crm` source. |
| BOOT-02 — Project / Code Setup | Completed | `setup` | `docs/ARCHITECTURE.md`, `docs/CHANGELOG.md` | `src/` layout, `zod@^4.6.7`, `no-store` Next config, `env.ts`, `http.ts`, 11/11 tests, typecheck, lint, build & live `/health` pass. |
| BOOT-03 — Design System | Completed (Build/HTTP/Unit Verified; Interactive Browser Check Pending) | `setup` | `docs/DESIGN.md`, `docs/CHANGELOG.md` | Branding tokens, WCAG contrast engine, 3-font registry (Inter-only preload), 2 layout + 11 UI primitives, dev-only `/design-system` (404 in prod). 17/17 tests, typecheck, lint, build pass. |
| WEB-FE-01 — Public API Documentation Synchronization | Completed | `feature/web-fe-01-api-documentation-sync` | `docs/features/web-fe-01-public-api-documentation-sync.md`, `docs/api/` | Synced eight public backend endpoints and authenticated draft preview from `feat/websites@963747d`; recorded backend documentation discrepancies. |
| WEB-FE-02 — Multi-Tenant Hostname Resolution & Availability | Completed | `feature/web-fe-02-tenant-resolution` | `docs/features/web-fe-02-tenant-resolution.md` | Trusted `Host`-only resolution, `no-store` + React `cache()`, canonical `308` HTTPS redirects, fail-closed `404`/`unavailable`/`service_error` screens, temp resolved screen. 36/36 unit tests + live/stub `next start` verified. |
| WEB-FE-03 — Website Template, Branding, Header & Footer | Completed | `feature/web-fe-03-website-template` | `docs/features/web-fe-03-website-template.md` | `modern` template registry, global config fetch (`no-store`), scoped brand/font tokens, same-origin asset proxy, header/footer variants, mobile nav, privacy dialog. Merged to `features/website` (`85ddb06`). |
| WEB-FE-04 — Homepage & Dynamic Section Rendering | Completed | `feature/web-fe-04-homepage-sections` | `docs/features/web-fe-04-homepage-sections.md` | Public page schema/API (`no-store`), pure `SectionRenderer` covering all 10 section types, variants, carousel, safe filtering, unsupported-section skipping. Merged to `features/website` (`05514fc`). |
| WEB-FE-05 — Public Pages, Course Catalog & Course Details | Completed | `feature/web-fe-05-public-pages` | `docs/features/web-fe-05-public-pages.md` | `/about`, `/courses` (paginated), `/courses/[slug]`, `/faculty`, `/achievements`, `/contact`, shared `CourseCard` & `PageHeader`, course APIs (`no-store`). Merged to `features/website` (`9047fee`). |
| WEB-FE-06 — Admission Enquiry Forms & Contact Actions | Completed | `feature/web-fe-06-admission-enquiry` | `docs/features/web-fe-06-admission-enquiry.md` | Same-origin `POST /api/enquiries`, reusable `<AdmissionEnquiryForm />`, consent/privacy, non-PII attribution, honeypot, idempotency, floating/mobile contact bar. Merged to `features/website` (`c8ffe4a`). |
| WEB-FE-07 — SEO, Metadata, Sitemap & Structured Data | Completed | `feature/web-fe-07-seo-metadata` | `docs/features/web-fe-07-seo-metadata.md` | Dynamic `generateMetadata()`, canonicals, OG/Twitter, favicon (starter icon removed), Google verification, `/sitemap.xml`, `/robots.txt`, XSS-safe JSON-LD. Merged to `features/website` (`2936f7d`). |
| WEB-FE-08 — CRM Preview Integration & Visual Parity | Partial (Foundation Done; Live Auth Blocked) | `feature/web-fe-08-draft-preview` | `docs/features/web-fe-08-draft-preview.md` | Built `src/features/preview/` adapter/API/fail-closed auth, minimal `previewMode` guards, `/preview` routes, scoped headers, and `Disallow: /preview/`. Merged to `features/website` (`2daff96`). Live CRM launch blocked on backend session exchange & draft asset streaming. |
| WEB-FE-09 — Vercel Deployment & Custom Domain Integration | Partial (Prep & Local Prod Audit Done; Live Infra Pending) | `feature/web-fe-09-vercel-deployment` | `docs/features/web-fe-09-vercel-deployment.md` | Audited all 15 `force-dynamic` routes, env hygiene, zero `NEXT_PUBLIC_`/`VERCEL_` leaks, backend `vercel-client.ts`, wildcard DNS & custom domain checklist. `vercel` CLI/project absent; no remote deploy performed. |
| WEB-FE-10 — Final End-to-End Integration & Security Verification | Complete — CONDITIONALLY READY | `feature/web-fe-10-final-integration-verification` | `docs/features/web-fe-10-final-integration-verification.md` | 80/80 tests, lint, typecheck, production build and npm audits pass; local production fail-closed checks pass. No published test tenants, Vercel project/DNS, or preview-session endpoints available for live verification. |

## Current Focus

`WEB-FE-10 — Final Website Integration & Security Verification` is complete with conditional readiness on `feature/web-fe-10-final-integration-verification`. The verification report records test evidence and live checks blocked on tenant fixtures, backend preview-session contracts, and Vercel/DNS access.

## Next

1. Provision the shared Vercel project and authorized isolated test institutes, then complete the live tenant, domain, enquiry, responsive, and performance checks listed in the WEB-FE-10 report.
2. Approve and implement the backend preview-session and draft-asset contracts, then complete **`WEB-CRM-11 — Production Website Preview Integration`**. WEB-CRM-11 is not complete.

## Do NOT Touch / Already Locked

- `docs/WORKFLOW.md`, `docs/AI_RULES.md`, `docs/features/_TEMPLATE.md` (protected workflow files)
- `studentconnect-backend` and `studentconnect-crm` repositories (read-only during this project)
- Approved architecture decisions in `docs/DECISIONS.md` (`[001]`–`[007]`)

## Blockers & Open Decisions

- **Verification note (non-blocking):** Interactive Chrome browser check of `/design-system` could not connect (`DevToolsActivePort` missing). Automated tests, TypeScript, ESLint, production build, dev SSR, prod 404 guard, and Inter-only font preload all passed.
- **Feature-stage open decisions:**
  1. **Local multi-tenant hostname testing (resolved for WEB-FE-02):** Backend `tldts.parse()` rejects special-use `*.localhost` hostnames. Use real `Host` headers / `/etc/hosts` entries matching `WEBSITE_BASE_DOMAIN` (e.g. `studentconnect.com` or `localtest.me`) or local `node:http` stub backend for fixture verification; zero override headers/params exist in app code.
  2. **Media delivery (resolved for WEB-FE-03):** Implemented same-origin tenant-scoped `no-store` streaming proxy at `src/app/api/website-assets/[assetId]/route.ts` paired with plain `<img>` (`PublicAssetImage`, graceful `onError` fallback) so revoked assets are never cached by `/_next/image`.
  3. **Before `WEB-FE-05` / `WEB-FE-06` — Privacy route (`/privacy`) & Student Portal URL:** Backend exposes `footer.privacy_link_enabled` + `privacy.sections[]` (required for enquiries) with no `/privacy` in the approved route list; `header.show_student_portal_link` has no URL in the public API response.
  4. **Before `WEB-FE-06` — Enquiry/media proxy vs backend CORS + rate-limit IP:** Backend `/v1/public/websites` uses static `CORS_ORIGINS` (empty by default). Proxying via Next.js solves CORS but concentrates visitors behind the Next.js server IP against backend `req.ip` rate limiters.
  5. **Before `WEB-FE-08` — Cross-app CRM preview auth:** Backend `GET /v1/institutes/:instituteId/website/preview` requires institute bearer auth and returns 60s signed storage URLs; no cross-origin preview ticket/token endpoint exists yet.
  6. **Before `WEB-FE-09` — Production infra (`WEB-BE-12` prereq):** Shared Vercel project, `*.studentconnect.com` wildcard DNS/TLS, and backend Vercel credentials are unverified. Minor backend note: `GET /v1/public/websites/resolve` omits `Cache-Control: no-store`.
  7. **Doc drift noted (informational):** `studentconnect-crm/docs/STATE.md` contains a stale note calling mobile/phone optional; actual backend `websitePublicEnquirySchema` strictly requires `phone` (7–15 digits).
