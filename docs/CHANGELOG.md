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
