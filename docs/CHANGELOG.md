# Changelog

Newest entry at the top.

This records meaningful completed work, not every code change.

Never edit old entries.

## Entry Format

- Use feature slug or area as heading.
- Include enough detail to understand scope.
- Link/reference the feature document.
- Reference decisions.
- Note known bugs or gaps explicitly.

## WEB-FE-10 — 2026-12-24

**Feature**

- `docs/features/web-fe-10-final-integration-verification.md`

**Built / Verified**

- Ran 80 automated tests, ESLint, Next.js type generation/typecheck, production build, full and production-only npm audits, plus read-only local development, production, and backend smoke checks. All executed quality gates passed; npm audits reported zero vulnerabilities. Live `localhost:3002/` returns intentional noindex 404 because localhost is not a tenant host; `/design-system` works in development.
- Reviewed tenant resolution, cache behavior, public enquiry and media proxies, SEO/JSON-LD, preview safeguards, and deployment configuration. No confirmed in-scope code defect was found.
- Recorded conditional readiness and outstanding live tenant, CRM preview-session, Vercel, DNS/TLS, browser accessibility, and performance verification requirements. No customer data, enquiries, DNS, backend, or CRM records were changed.

**Decisions**

- None.

**Known bugs / gaps**

- WEB-FE-08 remains fail-closed until backend preview-session exchange and draft-asset streaming are available. Live Vercel/custom-domain and multi-tenant lifecycle checks remain unverified.

## WEB-FE-09 (Vercel Deployment Preparation & Runbook) — 2026-12-24

**Feature**

- `docs/features/web-fe-09-vercel-deployment.md`

**Built / Audited**

- Audited deployment readiness across all 15 App Router routes (`force-dynamic`), `next.config.ts`, `src/lib/env.ts`, `src/lib/http.ts`, `src/features/website/hostname.ts`, `src/app/design-system/page.tsx` (prod `404`), `src/app/layout.tsx` (default `noindex, nofollow`), and `studentconnect-backend` (`vercel-client.ts`, `website-domains.service.ts`, `domain-verification.service.ts` — read-only).
- Confirmed zero `NEXT_PUBLIC_*` secrets, zero `VERCEL_*` credentials in `studentconnect-website`, and native Vercel Next.js compatibility without an unnecessary `vercel.json`.
- Updated `.env.example` to document optional build-time `CRM_PREVIEW_ALLOWED_ORIGINS` and explicitly note that `VERCEL_API_TOKEN` / `VERCEL_TEAM_ID` / `VERCEL_WEBSITE_PROJECT_ID` belong solely in `studentconnect-backend`.
- Added deployment runbook covering shared Vercel project settings, env vars, `*.studentconnect.com` wildcard DNS & TLS options (preserving existing `crm`/`student`/`api`/email records), custom domain responsibility split, caching/isolation, rate-limit egress IP note, rollback, and manual infrastructure steps.
- Left changes uncommitted and unpushed per user instruction.

**Decisions**

- None (aligned with `DECISIONS.md` `[001]`–`[007]`).

**Known bugs / notes**

- `vercel` CLI is not installed and no `.vercel/` project link exists locally; live Vercel deployment, TLS certificates, wildcard DNS, and production custom domain checks were **not** performed.
- Five unused Create Next App starter SVGs remain in `public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).

## WEB-FE-08 (Frontend Preview Foundation & Fail-Closed Routes) — 2026-12-24

**Feature**

- `docs/features/web-fe-08-draft-preview.md`

**Built**

- Built `src/features/preview/` (`types.ts`, `schema.ts`, `helpers.ts`, `adapter.ts`, `api.ts`, `auth.ts`, `preview-context.tsx`, `components/preview-status-screen.tsx`, `components/preview-route-view.tsx`, `index.ts`) implementing pure draft snapshot projection (all 10 section types, draft order, disabled/unsupported handling, strict HTTPS/proxy asset validation, forced `noindex,nofollow,noarchive`), authenticated header-only `no-store` preview client, and fail-closed `authorizePreviewRequest()`.
- Added minimal `previewMode` guards (default `false`) to `WebsiteTemplateShell`, `ModernWebsiteLayout`, header/footer/mobile nav, `PageHeader`, `FloatingContactActions`, `AdmissionEnquiryForm`, section components, and course/contact views: prefixes internal links with `/preview`, blocks `POST /api/enquiries` and `<AttributionCapture />`, and renders external contact/social/map actions inert without duplicating UI trees.
- Added fail-closed `src/app/preview/page.tsx` and `src/app/preview/[...slug]/page.tsx`, scoped `/preview` & `/preview/:path*` `private, no-store, max-age=0` / `noindex, nofollow, noarchive` / `Referrer-Policy: no-referrer` / `CSP: frame-ancestors` headers in `next.config.ts`, and `Disallow: /preview/` in `robots.txt`.
- Added unit tests (`src/features/preview/preview.test.ts`, updated `seo.test.ts` and `package.json`): 80/80 pass, typecheck/lint/build pass, and live `next start` header/isolation checks pass.
- Left changes uncommitted and unpushed per user instruction.

**Decisions**

- None (aligned with `DECISIONS.md` `[001]`–`[007]`).

**Known bugs / notes**

- Live cross-app CRM launch & browser visual-parity checks remain blocked on missing backend preview-session exchange and draft asset streaming endpoints.
- `next.config.ts` `headers()` evaluates `CRM_PREVIEW_ALLOWED_ORIGINS` at `next build` time, not runtime (confirmed during `next start` testing).

## WEB-FE-08 (Contract Discovery & Blocker Report) — 2026-12-24

**Feature**

- `docs/features/web-fe-08-draft-preview.md`

**Built**

- Audited `studentconnect-backend` draft preview routes (`website-publication.routes.ts`, `website-assets.service.ts`, `website-composition.service.ts`) and `docs/api/website-draft-preview.md`.
- Documented exact blockers (missing cross-app preview ticket/session exchange contract, 60s signed storage URLs with no preview-session asset streaming endpoint, and missing `CRM_PREVIEW_ALLOWED_ORIGINS` frame-ancestors policy).
- Documented proposed minimal backend contract, target shared-renderer preview architecture, and `WEB-CRM-11` integration contract.
- No code modified and no insecure workaround implemented; left uncommitted per user instruction.

**Decisions**

- None (awaiting human approval for cross-app preview auth contract).

**Known bugs / notes**

- `WEB-FE-08` is **Blocked**; `WEB-FE-09` public website deployment is unblocked (`WEB-FE-01`–`WEB-FE-07` merged at `2936f7d`).

## WEB-FE-07 — 2026-12-24

**Feature**

- `docs/features/web-fe-07-seo-metadata.md`

**Built**

- Added `publicSitemapSchema` (`src/features/website/seo.schema.ts`), `fetchPublicSitemap()` (`api.ts`, `cache: 'no-store'`), and exposed React `cache()`d `lookupPublicWebsiteConfig()` (`resolve.ts`).
- Built pure SEO & structured data modules (`src/features/website/seo.ts`, `structured-data.ts`, `metadata.ts`) covering HTTPS canonical URLs, Open Graph, Twitter Card, tenant favicon/logo fallback, Google verification validation, robots directive parsing, XML sitemap builder (escaping, strict origin check, no fabricated `lastmod`/`priority`/`changefreq`, empty `<urlset>` when `noindex`), `robots.txt` builder, and XSS-safe JSON-LD serialization (`<`, `>`, `&`, `\u2028`, `\u2029`).
- Added dynamic `no-store` Route Handlers: `src/app/sitemap.xml/route.ts` and `src/app/robots.txt/route.ts`.
- Added `<JsonLd />` (`src/components/common/json-ld.tsx`), removed starter `src/app/favicon.ico`, and wired `generateMetadata()` + structured data (`EducationalOrganization`, `WebSite`, `WebPage`, `AboutPage`, `ContactPage`, `CollectionPage`, `Course`, `BreadcrumbList`) across all 7 public routes.
- Added unit tests (`src/features/website/seo.test.ts`) and updated `package.json` test script (72/72 pass).
- Left changes uncommitted and unpushed per user instruction.

**Decisions**

- None (aligned with `DECISIONS.md` `[001]`–`[007]`).

**Known bugs / notes**

- Live search engine crawling, Google Search Console verification, and rich-result checks cannot be performed until production deployment (`WEB-FE-09`).

## WEB-FE-06 — 2026-12-24

**Feature**

- `docs/features/web-fe-06-admission-enquiry.md`

**Built**

- Added `src/features/enquiries/` module (`types.ts`, `schema.ts` mirroring `websitePublicEnquirySchema`, `attribution.ts`, `options.ts`, `api.ts`, `load-options.ts`, `index.ts`) with zero new dependencies.
- Implemented same-origin `POST /api/enquiries` Route Handler (`src/app/api/enquiries/route.ts`): trusted `Host` tenant resolution, 32 KiB limit, strict Zod validation, server-side `attribution.hostname` overwrite, `Idempotency-Key` forwarding, safe error mapping (`400`/`404`/`409`/`413`/`429`/`503`), `no-store`, and no blind forwarding of untrusted `X-Forwarded-For`/`X-Forwarded-Host`.
- Built reusable `<AdmissionEnquiryForm />` (`src/features/enquiries/components/admission-enquiry-form.tsx`) with course→branch compatibility filtering/auto-clear, unchecked-by-default contact & privacy consent checkboxes, parent/guardian note, inline `PrivacyPolicyDialog`, hidden honeypot, memory-only `idempotency_key` rotation, and full validation/loading/error/success states (no form PII in browser storage).
- Added `<AttributionCapture />` (non-PII `sessionStorage` entry attribution) and `<FloatingContactActions />` (`sm+` floating WhatsApp button + `< sm` safe-area mobile quick-action bar) in `ModernWebsiteLayout`.
- Wired contextual entry points into homepage/subpage `AdmissionEnquirySection` (`presentation === "full"`), branch enquiry links (`?branch=`), and `/contact` (`?course=`, `?branch=`, dedicated form card when not already present).
- Added unit tests (`src/features/enquiries/enquiries.test.ts`) and updated `package.json` test script (63/63 pass).
- Left changes uncommitted and unpushed per user instruction.

**Decisions**

- None (aligned with `DECISIONS.md` `[001]`–`[007]`).

**Known bugs / notes**

- Same-origin proxy concentrates visitor requests behind the Next.js server IP against backend `req.ip` rate limiters until trusted proxy configuration is finalized in `WEB-FE-09`.
- Live CRM row verification requires an isolated published institute fixture in the live database and was not run in this session.

## WEB-FE-05 — 2026-12-24

**Feature**

- `docs/features/web-fe-05-public-pages.md`

**Built**

- Added `courseSlugSchema`, `publicCourseCatalogSchema`, `publicCourseDetailSchema` (`src/features/website/course.schema.ts`), `fetchPublicCourses()` and `fetchPublicCourse()` (`src/features/website/api.ts`, `cache: 'no-store'`, echoed course slug mismatch fail-closed check), and request-scoped `lookupPublicCourses()` / `lookupPublicCourse()` (`resolve.ts`).
- Extracted shared `<CourseCard />` (`src/templates/modern/sections/course-card.tsx`) reused by homepage `FeaturedCoursesSection` and `/courses` catalog; added shared `<PageHeader />` (`src/templates/modern/page-header.tsx`) with breadcrumbs.
- Added pure view components (`src/templates/modern/views/`): `CourseCatalogView` (paginated `limit=12`, graceful empty state), `CourseDetailView` (duration, eligibility, highlights, cover image, `hidden`/`starting_from`/`fixed` price modes, friendly resolved branch names, contextual `/contact?course=...` CTA), and `ContactDetailsBand`.
- Implemented all six approved public routes as thin dynamic Server Components: `src/app/about/page.tsx`, `src/app/courses/page.tsx`, `src/app/courses/[slug]/page.tsx`, `src/app/faculty/page.tsx`, `src/app/achievements/page.tsx`, and `src/app/contact/page.tsx`.
- Added unit tests (`src/features/website/course.test.ts`) and updated `package.json` test script (57/57 pass).
- Left changes uncommitted and unpushed per user instruction.

**Decisions**

- None (aligned with `DECISIONS.md` `[001]`–`[007]`).

**Known bugs / notes**

- Enquiry form submission belongs to `WEB-FE-06`; no fake `<form>` is rendered on `/contact`.
- Interactive browser visual/keyboard check across viewports was not run in this session.

## WEB-FE-04 — 2026-12-24

**Feature**

- `docs/features/web-fe-04-homepage-sections.md`

**Built**

- Added public page types/schemas (`src/features/website/page.types.ts`, `page.schema.ts`), `fetchPublicPage()` (`GET /v1/public/websites/:slug/pages/:page`, `cache: 'no-store'`, echoed page mismatch fail-closed check), and request-scoped `lookupPublicPage()` reusing React `cache()`.
- Implemented pure, prop-driven section components under `src/templates/modern/sections/` for all 10 backend-supported types (`hero`, `institute_highlights`, `about`, `featured_courses`, `why_choose_us`, `faculty_showcase`, `achievements`, `testimonials` + accessible manual `TestimonialsCarousel`, `branches`, and `admission_enquiry`), supporting all layout variants (`standard`, `split`, `centered`, `cards`, `minimal`) and presentations (`cards`/`quotes`/`carousel`, `button`/`compact`/`full`).
- Added `SectionRenderer` (`section-renderer.tsx`) preserving published ordering, alternating section tones, promoting only the first `hero` to `<h1>` (with `sr-only` fallback when absent), omitting empty collections/wrappers, and safely ignoring unsupported section types.
- Enforced public safety rules: hidden course prices suppressed, internal `branch_ref` omitted from UI, student achievement photos disabled, testimonial ratings omitted when `null`, unsafe `maps_url` rejected, controlled images routed through `resolvePublicAssetProxySrc()` + `<PublicAssetImage />`, and no fake enquiry `<form>`.
- Wired `src/app/page.tsx` to load and render the published `home` page inside `WebsiteTemplateShell`.
- Added unit tests (`src/features/website/page.test.ts`) and updated `package.json` test script (52/52 pass).
- Left changes uncommitted and unpushed per user instruction.

**Decisions**

- None (aligned with `DECISIONS.md` `[001]`–`[007]`).

**Known bugs / notes**

- Pending destination routes (`/about`, `/courses`, `/courses/[slug]`, `/contact`) are implemented in `WEB-FE-05`; admission enquiry form submission arrives in `WEB-FE-06`.
- Interactive browser visual/keyboard check across viewports was not run in this session.

## WEB-FE-03 — 2026-12-24

**Feature**

- `docs/features/web-fe-03-website-template.md`

**Built**

- Added `publicWebsiteConfigSchema`, `fetchPublicWebsiteConfig()` (`GET /v1/public/websites/:slug` with `cache: 'no-store'` and slug-mismatch fail-closed check), and request-scoped `resolvePublicWebsiteShell()` reusing React `cache()`.
- Added strict link, route, phone, email, WhatsApp, external HTTP(S), address, and same-tenant asset-proxy validators (`src/features/website/links.ts`).
- Added same-origin tenant-scoped `no-store` streaming image proxy (`src/app/api/website-assets/[assetId]/route.ts`) enforcing trusted `Host` lookup, UUID validation, allow-listed MIME types (`image/jpeg`, `image/png`, `image/webp`), `nosniff`, `noindex`, and immediate revocation.
- Added revocation-safe `<PublicAssetImage />` (`src/components/common/public-asset-image.tsx`) with graceful error fallback and added optional controlled `open`/`onOpenChange` props to `src/components/ui/mobile-nav-drawer.tsx`.
- Built the approved `modern` template and strict registry (`src/templates/registry.tsx`, `src/templates/modern/*`): scoped branding/font CSS vars (`data-appearance`, `data-font`, `buildBrandStyle`), `standard`/`centered`/`compact` header variants, `standard`/`columns`/`minimal` footer variants, active-route navigation, accessible mobile nav drawer, and in-page `PrivacyPolicyDialog` (`@base-ui/react/dialog`).
- Updated `src/app/page.tsx` to render `WebsiteTemplateShell` with a minimal safe layout-verification content area (removed superseded `resolved-website-screen.tsx`) and added `[data-font]` scoped `font-family` rule in `src/app/globals.css`.
- Added unit tests (`src/features/website/links.test.ts` and config tests in `api.test.ts`) and updated `package.json` test script (47/47 pass).
- Left changes uncommitted and unpushed per user instruction.

**Decisions**

- None (aligned with `DECISIONS.md` `[001]`–`[007]`).

**Known bugs / notes**

- Backend `GET /v1/public/websites/:slug` does not include a Student Portal URL; `header.show_student_portal_link` is safely omitted until a trusted URL contract exists.
- Subpage routes (`/about`, `/courses`, `/faculty`, `/achievements`, `/contact`) are pending `WEB-FE-05`/`WEB-FE-06`.
- Interactive browser visual/keyboard check across viewports was not run in this session.

## WEB-FE-02 — 2026-12-24

**Feature**

- `docs/features/web-fe-02-tenant-resolution.md`

**Built**

- Implemented server-only multi-tenant hostname normalization, validation, trusted `Host`-only header parsing (ignoring `X-Forwarded-Host`/override headers), and validated canonical redirect URL builder (`src/features/website/hostname.ts`, `schema.ts`, `types.ts`).
- Implemented stateless backend resolution service (`src/features/website/api.ts`) calling `GET /v1/public/websites/resolve` via `src/lib/http.ts` (`cache: 'no-store'`), verifying echoed `requested_hostname`, preserving collapsed `404 WEBSITE_NOT_FOUND` behavior, and failing closed on backend/contract errors.
- Integrated single-render request-scoped deduplication via React `cache()` (`src/features/website/resolve.ts`) with no global mutable state, no middleware/`proxy.ts`, and no persistent caching.
- Added reusable neutral status screens (`src/components/common/website-status-screen.tsx`) for `not_found`, `unavailable`, and `service_error`, wired into `src/app/not-found.tsx` and `src/app/error.tsx`, plus minimal temporary confirmation screen (`src/features/website/components/resolved-website-screen.tsx`).
- Updated `src/app/page.tsx` and added `src/app/[...slug]/page.tsx` to preserve valid paths and query parameters during `308` HTTPS canonical redirects from secondary hostnames while returning `404` for unimplemented inner paths on primary hostnames.
- Added 19 new unit/security tests (`src/features/website/hostname.test.ts`, `src/features/website/api.test.ts`) and updated `package.json` `test` script (36/36 total pass).
- Verified `npm test` (36/36), `npm run typecheck`, `npm run lint` (0 errors/warnings), `npm run build`, 12 end-to-end `next start` checks against an isolated multi-tenant stub backend and the live `http://localhost:4000` backend (unknown-host `404`).

**Decisions**

- None (aligned with `DECISIONS.md` `[001]`–`[004]`).

**Known bugs / notes**

- Backend `GET /v1/public/websites/resolve` still omits `Cache-Control: no-store` and emits `ETag` (confirmed live); frontend enforces `cache: 'no-store'`.
- Backend `tldts.parse()` rejects special-use `*.localhost` hostnames; use real `Host` headers / `/etc/hosts` or `*.localtest.me` for local backend tests.
- Interactive visual browser check across mobile/desktop viewports was not run in this session.

## WEB-FE-01 — 2026-12-24

**Feature**

- `docs/features/web-fe-01-public-api-documentation-sync.md`

**Built**

- Added the API index and synchronized public website contracts for hostname resolution, published configuration/content, courses, controlled assets, enquiries, and SEO/sitemap data.
- Documented the institute-authenticated draft preview separately from public routes.
- Recorded source backend revision `feat/websites@963747d87a70a6f4c75c1dfa52ca5774cff3cd4b` and corrected older source-doc mismatches for contact sections, SEO fields, branding alt text, and course detail routing.
- Verified documented endpoints and rules against backend implementation and integration-test coverage; no side-effecting requests were made.

**Decisions**

- None.

**Known bugs**

- None identified in the documented contract. Existing cross-app preview auth remains an open prerequisite for WEB-FE-08, as tracked in STATE.md.

## Design System (BOOT-03) — 2026-12-24

**Feature**

- `N/A` (Bootstrap Stage 3 — Design System)

**Built**

- Installed minimal UI foundation dependencies: `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, and `@base-ui/react` (for accessible `MobileNavDrawer` focus trap/dialog semantics).
- Updated `docs/DESIGN.md` with semantic tokens, backend-aligned branding contract, appearance option modifiers (`clean`, `warm`, `bold`), font registry (`modern-sans`, `classic-serif`, `geometric-sans`), layout rules, UI primitive catalog, and accessibility/reduced-motion rules.
- Implemented `src/lib/utils.ts` (`cn`), `src/lib/branding.ts` (Zod validation + WCAG 2.1 luminance/contrast ink & focus-ring fallback + `buildBrandStyle`), `src/lib/branding.test.ts` (6 tests), and `src/lib/fonts.ts` (`Inter` preloaded; `Lora` and `Plus Jakarta Sans` with `preload: false`).
- Expanded `src/app/globals.css` with semantic surface/brand/status tokens, `[data-appearance]` & `[data-font]` selectors, `overflow-x: clip`, and `prefers-reduced-motion: reduce` guard; updated `src/app/layout.tsx` to use the font registry.
- Added layout primitives (`src/components/common/container.tsx`, `section.tsx`) and 11 UI primitives (`src/components/ui/button.tsx`, `input.tsx`, `textarea.tsx`, `select.tsx`, `checkbox.tsx`, `label.tsx`, `card.tsx`, `badge.tsx`, `separator.tsx`, `skeleton.tsx`, `mobile-nav-drawer.tsx`).
- Added dev-only showcase at `src/app/design-system/page.tsx` (`src/components/design-system/design-system-showcase.tsx`, returning generic HTTP `404` when `NODE_ENV === "production"`, `noindex, nofollow` in dev) with 4 fictional branding fixtures including a light-primary contrast stress test.
- Upgraded temporary foundation preview (`src/app/page.tsx`) to reuse the new primitives and show the dev-only showcase link exclusively outside production.
- Verified `npm test` (17/17), `npm run typecheck`, `npm run lint`, `npm run build`, prod `/design-system` HTTP `404` & `/` omitting showcase link, dev `:3002/design-system` HTTP `200` with `noindex, nofollow` & all 4 fixtures, and single preloaded font (`Inter` only) on `/`.

**Decisions**

- → `DECISIONS.md` `[006]` (Public branding & appearance strategy, no theme switcher)

**Known bugs**

- Interactive Chrome visual/click/keyboard check of `/design-system` was blocked because `DevToolsActivePort` was missing in the local Chrome profile; manual spot-check recommended.

## Foundation (BOOT-02) — 2026-12-24

**Feature**

- `N/A` (Bootstrap Stage 2 — Project / Code Setup)

**Built**

- Migrated Create Next App scaffold from root `app/` to approved `src/app/` layout and updated `tsconfig.json` (`@/* -> ./src/*`, `allowImportingTsExtensions`, `noFallthroughCasesInSwitch`, `forceConsistentCasingInFileNames`).
- Installed `zod@^4.6.7` (matching `studentconnect-backend` and `studentconnect-crm`); no excluded libraries installed.
- Updated `next.config.ts` for conservative multi-tenant defaults (`poweredByHeader: false`, `cacheComponents: false`, `partialPrefetching: false`, `images: { unoptimized: true }`).
- Added `.env.example` (and unignored it in `.gitignore`) for server-only `BACKEND_API_BASE_URL`, `BACKEND_API_TIMEOUT_MS`, and `WEBSITE_BASE_DOMAIN`.
- Implemented server-only `src/lib/env.ts` (Zod validation, lazy parsing safe for builds, browser runtime guard) and `src/lib/http.ts` (native `fetch` enforcing `cache: 'no-store'`, safe root-relative URL joining, timeout handling, `{ data }` / `{ error }` envelope parsing, typed `BackendApiError`, and `checkBackendHealth()`).
- Added foundation unit tests in `src/lib/env.test.ts` and `src/lib/http.test.ts` using Node's built-in test runner (`npm test`, 11/11 pass) plus `npm run typecheck`.
- Replaced scaffold pages with minimal `src/app/layout.tsx` (`Inter` via `next/font/google`, temporary `noindex, nofollow`), `src/app/globals.css`, generic `src/app/not-found.tsx`, and dynamic `src/app/page.tsx` foundation verification screen displaying live `GET /health` status.
- Verified `npm test` (11/11), `npm run typecheck`, `npm run lint`, `npm run build` (`/` dynamic `ƒ`), dev server HTTP 200 with `Cache-Control: no-store`, HTTP 404 fallback, and live backend `GET /health` (`200 ok`) + `GET /v1/public/websites/resolve` (`404 WEBSITE_NOT_FOUND`).

**Decisions**

- → `DECISIONS.md` `[001]`–`[007]`

**Known bugs**

- None. Minor Node warning (`MODULE_TYPELESS_PACKAGE_JSON`) during `node --test` because `package.json` omits `"type": "module"`; non-blocking.

## Foundation — [YYYY-MM-DD]

**Feature**

- `docs/features/[feature-slug].md` or `N/A`

**Built**

- [Foundation work completed.]

**Decisions**

- [None / → DECISIONS.md [NNN]]

**Known bugs**

- [None / known issues.]

## [feature-slug] — [YYYY-MM-DD]

**Feature**

- `docs/features/[feature-slug].md`

**Built**

- [What was implemented.]

**Decisions**

- [None / → DECISIONS.md [NNN]]

**Known bugs**

- [None / known issues.]

## WEB-FE-08 — Complete Deferred Secure Preview Integration

**Feature**

- `docs/features/web-fe-08-draft-preview.md`

**Built**

- Integrated the website server with the WEB-BE-13 one-time ticket exchange, host-only partitioned HttpOnly preview cookie, latest saved-draft endpoint, and protected same-origin draft asset handler.
- Updated the preview snapshot schema and adapter to the actual backend response; preserved the production renderer, preview interaction guards and no-store/noindex protections.
- Synchronized `docs/api/website-draft-preview.md` with the actual backend contract.
- Automated suite: 79/79 passed. Full authorized browser integration needs CRM login and isolated institute fixtures.

**Decisions**

- Reuse backend-issued 10-minute credential as a server-managed cookie; never expose it to browser JavaScript or URLs.

**Known bugs**

- Full successful CRM launch and multi-institute/browser compatibility are not verified without authorized fixtures and WEB-CRM-11 integration.

## M05-FINAL — Local preview framing recovery

- Restarted the local website development server on port 3002 with only the approved CRM origin, `http://localhost:3001`, in `CRM_PREVIEW_ALLOWED_ORIGINS`.
- Verified `/preview` and invalid-ticket launch responses retain private/no-store and noindex headers, and the preview-only CSP allows the CRM origin. Public website headers were not weakened.
- Updated the WEB-BE-13 handoff to identify the CRM-only `session_id` used for explicit revocation; the website never receives or uses that identifier.

## M05-FINAL — Local preview framing recovery

- Verified the running website app serves authenticated draft preview through the CRM iframe after configuring the exact local CRM origin in the preview-only CSP. Private/no-store and noindex headers remain in effect, and invalid-ticket launch clears its cookie and redirects to the clean preview route.
- Confirmed CRM-only `session_id` remains outside the website contract; the website continues to own the short-lived preview credential cookie.
- Single-institute renderer and mobile/desktop viewport checks passed. Two-institute authorization, protected asset and broader cookie compatibility verification remain pending because a second eligible local fixture is unavailable. No production deployment or domain infrastructure was changed.
