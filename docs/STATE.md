# Project State

**This is a snapshot of NOW, not project history. Keep it short.**

> `STATE.md` is a navigation snapshot. Validate it against the actual repository before consequential work. It does not override code, approved decisions, or architecture documentation.

## Workflow Status

- **Foundation:** NOT STARTED (CNA Next.js `16.5.3` scaffold exists; Stage 2 setup not started)
- **Architecture:** READY (Documented in `docs/ARCHITECTURE.md` & `docs/DECISIONS.md` `[001]`–`[007]`; pending human approval gate)
- **Design System:** NOT READY (Deferred to Stage 3 — `docs/DESIGN.md` still template defaults)
- **Current Task:** BOOT-01 — Project Understanding
- **Base Branch:** `main` (dev branch `dev` exists at same commit)
- **Active Branch:** `setup`
- **Current Phase:** Stage 1 (Project Understanding) complete — awaiting human approval gate before Stage 2 (`Project / Code Setup`)
- **Human Approval Required:** YES — review Project Understanding docs & open architectural decisions before Stage 2
- **Blocked:** NO hard blocker for Stage 2; open decisions listed below must be resolved before their dependent stages/features

## Foundation

**Status:** Not Started

Existing repository is a fresh Create Next App scaffold (`next@16.5.3`, `react@19.3.1`, `tailwindcss@4.3.3`, `npm`, root `app/` directory, `tsconfig.json` `@/* -> ./*`, `next.config.ts` with `cacheComponents: true` & `partialPrefetching: true`). No dependencies were installed and no source files were modified during Project Understanding.

## What's Done / In Progress / Next

| Feature / Stage | Status | Branch | Doc | Note |
| --- | --- | --- | --- | --- |
| BOOT-01 — Project Understanding | Needs Review | `setup` | `docs/PROJECT.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` | Populated from prompt + verified `studentconnect-backend` & `studentconnect-crm` source. Awaiting approval gate. |
| BOOT-02 — Project / Code Setup | Planned | `setup` | `docs/ARCHITECTURE.md` | Install approved deps, align `src/` layout & `next.config.ts` `no-store` settings, scaffold `lib/http.ts` & `lib/env.ts`. |
| BOOT-03 — Design System | Planned | `setup` | `docs/DESIGN.md` | Configure tokens for `modern` template, font registry, contrast safeguards, dev-only showcase. |
| WEB-FE-01 — Public API Documentation Synchronization | Planned | — | — | **Likely first feature** after `PROJECT READY`. |
| WEB-FE-02 — Multi-Tenant Hostname Resolution & Availability | Planned | — | — | Trusted resolve, canonical redirects, fail-closed 404. |
| WEB-FE-03 — Website Template, Branding, Header & Footer | Planned | — | — | `modern` template, tokens, header/nav/footer. |
| WEB-FE-04 — Homepage & Dynamic Section Rendering | Planned | — | — | 10 backend-supported sections in published order/variants. |
| WEB-FE-05 — Public Pages, Course Catalog & Course Details | Planned | — | — | `/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, `/contact`. |
| WEB-FE-06 — Admission Enquiry Forms & Contact Actions | Planned | — | — | `POST /v1/public/websites/:slug/enquiries` + direct contact links. |
| WEB-FE-07 — SEO, Metadata, Sitemap & Structured Data | Planned | — | — | Metadata, canonicals, OG, verification, `/sitemap.xml`, `/robots.txt`, JSON-LD. |
| WEB-FE-08 — CRM Preview Integration & Visual Parity | Planned | — | — | Needs approved cross-app preview auth contract first. |
| WEB-FE-09 — Vercel Deployment & Custom Domain Integration | Planned | — | — | Depends on live Vercel wildcard DNS/TLS & backend provider env setup. |
| WEB-FE-10 — Final End-to-End Integration & Security Verification | Planned | — | — | Full multi-tenant, safety, revocation, enquiry & SEO verification. |

## Current Focus

Completed `BOOT-01 — Project Understanding` documentation pass (uncommitted on `setup` pending human review/approval).

## Next

Obtain human approval on Stage 1 docs and open Stage 2 decisions, then execute Stage 2 (`Project / Code Setup`).

## Do NOT Touch / Already Locked

- `docs/WORKFLOW.md`, `docs/AI_RULES.md`, `docs/features/_TEMPLATE.md` (protected workflow files)
- `studentconnect-backend` and `studentconnect-crm` repositories (read-only during this project)
- Approved architecture decisions in `docs/DECISIONS.md` (`[001]`–`[007]`)
- `docs/DESIGN.md` (do not modify until Stage 3 — Design System)

## Blockers & Open Decisions

Genuine unresolved items discovered during repo inspection (none block approving Stage 1 docs; resolve before the noted stage/feature):

1. **Before Stage 2 (`Project / Code Setup`) — `src/` layout & `next.config.ts` caching defaults:** Confirm moving CNA root `app/` → `src/app/` (updating `tsconfig.json` `@/* -> ./src/*`) and disabling/adjusting `cacheComponents: true` & `partialPrefetching: true` for strict multi-tenant `no-store`.
2. **Before Stage 2 / `WEB-FE-02` — Local dev env & hostname testing:** Confirm env variable names (e.g., server-only `BACKEND_API_BASE_URL`, `WEBSITE_BASE_DOMAIN`) and local multi-tenant hostname workflow.
3. **Before `WEB-FE-03` / `WEB-FE-04` — Media delivery (`next/image` vs revocation):** Backend `/assets/:assetId` is `no-store` for live revocation; decide between `unoptimized: true` / `<img>` vs a `no-store` streaming proxy Route Handler so `/_next/image` does not cache revoked images.
4. **Before `WEB-FE-05` / `WEB-FE-06` — Privacy route (`/privacy`) & Student Portal URL:** Backend provides `footer.privacy_link_enabled` + `privacy.sections[]` (required for enquiries) with no `/privacy` in the approved route list; `header.show_student_portal_link` has no URL in the public API payload.
5. **Before `WEB-FE-06` — Enquiry & media proxy vs backend CORS + rate-limit IP:** Backend `/v1/public/websites` relies on static `CORS_ORIGINS` (empty by default; cannot enumerate arbitrary custom domains). Proxying via Next.js solves CORS but concentrates visitor traffic behind the Next.js server IP against backend `req.ip` rate limiters (`120/min` content, `60/min` media, `30/min` IP enquiry, `15/min` site enquiry).
6. **Before `WEB-FE-08` — Cross-app CRM preview auth:** Backend `GET /v1/institutes/:instituteId/website/preview` requires institute bearer auth and returns 60s signed storage URLs; no cross-origin preview ticket/token endpoint exists yet.
7. **Before `WEB-FE-09` — Production infra (`WEB-BE-12` prereq):** Shared Vercel project, `*.studentconnect.com` wildcard DNS/TLS, and backend `VERCEL_API_TOKEN` / `VERCEL_TEAM_ID` / `VERCEL_WEBSITE_PROJECT_ID` are not yet provisioned/verified. Minor backend note: `GET /v1/public/websites/resolve` omits `Cache-Control: no-store` header (frontend still passes `cache: 'no-store'`).
8. **Doc drift noted (informational):** `studentconnect-crm/docs/STATE.md` contains a stale note calling mobile/phone optional; actual backend `websitePublicEnquirySchema` strictly requires `phone` (7–15 digits).
