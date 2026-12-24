# Project State

**This is a snapshot of NOW, not project history. Keep it short.**

> `STATE.md` is a navigation snapshot. Validate it against the actual repository before consequential work. It does not override code, approved decisions, or architecture documentation.

## Workflow Status

- **Foundation:** READY (Stage 2 `BOOT-02` complete and verified; `src/` layout, `zod@^4.6.7`, env/HTTP helpers, `no-store` config, tests, typecheck, lint, build, and live `/health` check pass)
- **Architecture:** READY (Documented in `docs/ARCHITECTURE.md` & `docs/DECISIONS.md` `[001]`–`[007]`)
- **Design System:** NOT READY (Next stage: `BOOT-03 — Design System`; `docs/DESIGN.md` still template defaults)
- **Current Task:** BOOT-02 — Project / Code Setup (Complete)
- **Base Branch:** `main` (`dev` branch also exists)
- **Active Branch:** `setup`
- **Current Phase:** Stage 2 (`Project / Code Setup`) complete — ready for `BOOT-03 — Design System`
- **Human Approval Required:** NO (Stage 2 verified; stop before starting `BOOT-03` until requested)
- **Blocked:** NO hard blocker for `BOOT-03`; feature-specific open decisions remain tracked below

## Foundation

**Status:** Ready

Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `^5` (`strict: true`, `@/* -> ./src/*`, `allowImportingTsExtensions: true`), Tailwind CSS `4.3.3`, ESLint `^10`, `zod@^4.6.7`, `.env.example`, server-side `src/lib/env.ts` and native-`fetch` `src/lib/http.ts` (`cache: 'no-store'`), minimal `src/app/layout.tsx`, `src/app/globals.css`, generic `src/app/not-found.tsx`, and temporary `noindex` dynamic foundation screen `src/app/page.tsx`. No Axios, TanStack Query, Zustand, Redux, `next-themes`, Prisma, or Supabase client installed.

## What's Done / In Progress / Next

| Feature / Stage | Status | Branch | Doc | Note |
| --- | --- | --- | --- | --- |
| BOOT-01 — Project Understanding | Completed | `setup` | `docs/PROJECT.md`, `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` | Populated from prompt + verified `studentconnect-backend` & `studentconnect-crm` source. |
| BOOT-02 — Project / Code Setup | Completed | `setup` | `docs/ARCHITECTURE.md`, `docs/CHANGELOG.md` | `src/` layout, `zod@^4.6.7`, `no-store` Next config, `env.ts`, `http.ts`, 11/11 tests, typecheck, lint, build & live `/health` pass. |
| BOOT-03 — Design System | Planned | `setup` | `docs/DESIGN.md` | Next stage: configure tokens for `modern` template, font registry, contrast safeguards, dev-only showcase. |
| WEB-FE-01 — Public API Documentation Synchronization | Planned | — | — | Likely first feature after `PROJECT READY`. |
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

`BOOT-02 — Project / Code Setup` is complete and verified on branch `setup`.

## Next

Start **`BOOT-03 — Design System`** when requested (configure `docs/DESIGN.md`, semantic branding tokens, approved font registry, and dev-only showcase).

## Do NOT Touch / Already Locked

- `docs/WORKFLOW.md`, `docs/AI_RULES.md`, `docs/features/_TEMPLATE.md` (protected workflow files)
- `studentconnect-backend` and `studentconnect-crm` repositories (read-only during this project)
- Approved architecture decisions in `docs/DECISIONS.md` (`[001]`–`[007]`)
- `docs/DESIGN.md` (untouched until `BOOT-03 — Design System`)

## Blockers & Open Decisions

None block `BOOT-03 — Design System`. Feature-stage decisions remain open:

1. **Before `WEB-FE-02` — Local multi-tenant hostname testing:** Confirm local hostname workflow (e.g., `*.localhost:3000` + backend `WEBSITE_BASE_DOMAIN`).
2. **Before `WEB-FE-03` / `WEB-FE-04` — Media delivery:** `next.config.ts` currently sets `images: { unoptimized: true }` as the safe revocation-preserving default; confirm whether to keep plain `<img>` / `unoptimized` or add a `no-store` streaming proxy Route Handler.
3. **Before `WEB-FE-05` / `WEB-FE-06` — Privacy route (`/privacy`) & Student Portal URL:** Backend exposes `footer.privacy_link_enabled` + `privacy.sections[]` (required for enquiries) with no `/privacy` in the approved route list; `header.show_student_portal_link` has no URL in the public API response.
4. **Before `WEB-FE-06` — Enquiry/media proxy vs backend CORS + rate-limit IP:** Backend `/v1/public/websites` uses static `CORS_ORIGINS` (empty by default). Proxying via Next.js solves CORS but concentrates visitors behind the Next.js server IP against backend `req.ip` rate limiters (`120/min` content, `60/min` media, `30/min` IP enquiry, `15/min` site enquiry).
5. **Before `WEB-FE-08` — Cross-app CRM preview auth:** Backend `GET /v1/institutes/:instituteId/website/preview` requires institute bearer auth and returns 60s signed storage URLs; no cross-origin preview ticket/token endpoint exists yet.
6. **Before `WEB-FE-09` — Production infra (`WEB-BE-12` prereq):** Shared Vercel project, `*.studentconnect.com` wildcard DNS/TLS, and backend Vercel credentials are unverified. Minor backend note: `GET /v1/public/websites/resolve` omits `Cache-Control: no-store` (frontend still passes `cache: 'no-store'`).
7. **Doc drift noted (informational):** `studentconnect-crm/docs/STATE.md` contains a stale note calling mobile/phone optional; actual backend `websitePublicEnquirySchema` strictly requires `phone` (7–15 digits).
