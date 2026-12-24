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
