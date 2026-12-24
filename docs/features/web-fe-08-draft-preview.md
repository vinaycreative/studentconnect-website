# Feature: WEB-FE-08 — Secure Draft Preview Rendering

Status: Partial / Ready for backend exchange wiring (frontend foundation & fail-closed `/preview` routes implemented; live cross-app CRM launch blocked on missing backend preview-session & draft-asset endpoints)

Branch: `feature/web-fe-08-draft-preview`

## 1. Existing Contract Assessment

Audited `docs/api/website-draft-preview.md` and `studentconnect-backend` (`feat/websites@963747d`, read-only):

### Currently Implemented in Backend

- **`GET /v1/institutes/:instituteId/website/preview`** (`website-publication.routes.ts:56–66`):
  - Requires institute bearer token, institute context, permissions `website.read` + `website.preview` + `website.content.read`, active subscription, and `website.enabled` entitlement.
  - Emits `Cache-Control: private, no-store, max-age=0`, `Pragma: no-cache`, and `X-Robots-Tag: noindex, nofollow, noarchive`.
  - Returns `{ website: { id, slug, status }, draft_revision, snapshot, validation, effective_availability, asset_previews }`.
  - Composes draft content through `composeWebsiteSnapshot()` (`website-composition.service.ts`), filtering suppressed/ineligible profiles, revocations, testimonials without active consent, and unsafe HTML markup.
- **`GET /v1/institutes/:instituteId/website/assets/:assetId/preview`** (`website-assets.routes.ts:47–51`):
  - Same institute bearer auth; returns `{ url, expires_in_seconds }` where `url` is a short-lived (60s) Supabase Storage signed URL (`website-assets.service.ts:91–102`).

### Missing Contracts (Blockers for Live Cross-App CRM Launch)

1. **No cross-app preview ticket / session exchange endpoint:**
   - `studentconnect-website` has no CRM session/login and runs on a separate origin (`*.studentconnect.com` / custom domain) from `studentconnect-crm`.
   - Passing a CRM access token in a URL query parameter is prohibited (leaks via Referer/logs/history and grants broad CRM permissions beyond preview).
   - Relying on an unguessable URL alone is prohibited.
   - Building a duplicate authentication system in `studentconnect-website` is out of scope.
2. **No preview-session-scoped draft asset streaming endpoint:**
   - Current `asset_previews` contains 60-second signed Supabase Storage URLs directly. During multi-page preview navigation, signed URLs expire after 60s and expose the storage host to the browser rather than streaming privately through a revocation-checking endpoint.
3. **No approved frame-ancestor origin policy:**
   - No `CRM_PREVIEW_ALLOWED_ORIGINS` deployment env value is configured yet to scope `Content-Security-Policy: frame-ancestors` strictly to approved CRM origins on `/preview/**`.

## 2. Implemented Frontend Foundation (`studentconnect-website`)

Zero insecure workarounds, zero CRM tokens in URLs, zero unauthenticated draft exposure, and zero duplicate template hierarchies were introduced:

- **Core preview module (`src/features/preview/`):**
  - `types.ts` & `schema.ts`: `draftPreviewResponseSchema` matching `GET /v1/institutes/:instituteId/website/preview`.
  - `helpers.ts`: `prefixPreviewHref()` (prevents open redirects like `//evil`, `javascript:`, control chars), `validatePreviewAssetUrl()` (credential-free `https:` or `/api/preview-assets/[uuid]`), and `resolveDisplayAssetSrc()` (public mode strictly locked to same-tenant `/api/website-assets/[uuid]`).
  - `adapter.ts`: pure snapshot projectors (`adaptDraftSnapshotToConfig`, `adaptDraftSnapshotToPage`, `adaptDraftCourseCatalog`, `adaptDraftCourseDetail`) forcing `indexing_enabled: false`, `noindex,nofollow,noarchive`, `favicon_url: null`, `social_image_url: null`, `google_verification: null`, and `effective_primary_hostname: "preview.invalid"`. Handles all 10 section types in draft order, filters disabled sections/pages, degrades unknown section types safely, omits revoked/unsafe assets, and respects course price display modes.
  - `api.ts`: server-only `fetchAuthenticatedDraftPreview()` sending `Authorization: Bearer` + `X-Institute-Id` headers only, strict UUID check, `cache: 'no-store'`, and fail-closed `401`/`403`/`404`/`service_error` mapping.
  - `auth.ts`: server-only `authorizePreviewRequest()` intentionally failing closed with `{ status: "unconfigured" }` until the backend preview-session exchange endpoint exists. Never reads `?token=`, `?access_token=`, `?institute_id=`, or `?slug=` from URLs.
  - `preview-context.tsx`: lightweight Client Component context (`PreviewModeProvider`, `usePreviewMode()`) defaulting to `{ enabled: false, basePath: "" }`.
  - `components/preview-status-screen.tsx` & `components/preview-route-view.tsx`: neutral non-indexable fail-closed status screen (`unconfigured` / `unauthorized` / `forbidden` / `not_found` / `service_error`) and shared server renderer feeding the exact existing production template/views when authorized.
- **Minimal `previewMode` safety guards on existing production components (default `false`, zero public behavior change):**
  - `src/templates/types.ts`, `src/templates/registry.tsx`, `src/templates/modern/modern-website-layout.tsx`: compact top banner (`Draft preview — submissions and external actions are disabled`, `data-preview-mode="true"`), skips `<AttributionCapture />`, wraps subtree in `<PreviewModeProvider enabled basePath="/preview">`.
  - `src/features/enquiries/components/admission-enquiry-form.tsx`: visually intact in preview; blocks `fetch("/api/enquiries")` and displays `"Preview mode: enquiry submission is disabled."` on submit.
  - Navigation, header, footer, brand mark, page header, floating/mobile contact actions, all asset-bearing/link-bearing section components, and course/contact views: prefix internal links with `/preview`, resolve assets via `resolveDisplayAssetSrc(..., previewMode)`, and render `tel:`, `mailto:`, WhatsApp, social, and map links inert (`aria-disabled="true"`, no external `href`).
- **Fail-closed routes, headers, and robots policy:**
  - `src/app/preview/page.tsx` & `src/app/preview/[...slug]/page.tsx`: `dynamic = "force-dynamic"`, `robots: { index: false, follow: false, noarchive: true }`, no canonical/OG/favicon/verification metadata.
  - `next.config.ts`: `headers()` scoped strictly to `/preview` and `/preview/:path*` emitting `Cache-Control: private, no-store, max-age=0`, `Pragma: no-cache`, `X-Robots-Tag: noindex, nofollow, noarchive`, `Referrer-Policy: no-referrer`, and `Content-Security-Policy: frame-ancestors 'none'` (or `'self' <validated CRM_PREVIEW_ALLOWED_ORIGINS>` when set **at build time** — note below).
  - `src/features/website/seo.ts`: added `Disallow: /preview/` to `robots.txt` for available sites (defense in depth).

## 3. Proposed Minimal Backend Contract (For Approval)

1. **`POST /v1/institutes/:instituteId/website/preview-sessions`** (institute auth + `website.read` + `website.preview` + `website.content.read` + active subscription + `website.enabled`):
   - Generates a short-lived (e.g. 5–10 min), single-use **launch ticket** (opaque CSPRNG, stored hashed server-side) scoped strictly to `{ institute_id, website_id, member_id }`.
   - Returns `{ ticket, expires_in_seconds, preview_origin }`. Never exposes CRM access/refresh tokens.
2. **`POST /v1/public/website-previews/exchange`** (called **server-to-server** by `studentconnect-website`):
   - Consumes the single-use ticket atomically, rechecks website/institute/member permission & entitlement eligibility, and mints a short-lived opaque **preview session token** (stored hashed, revocable on logout/permission loss).
   - `studentconnect-website` stores that session token in an `HttpOnly; Secure; SameSite=None; Partitioned` cookie scoped strictly to `/preview` and immediately issues `303` to strip the ticket from the URL.
3. **`GET /v1/public/website-previews/current`** (authenticated by preview session token):
   - Revalidates session expiry, revocation, member permission, and entitlement on every call.
   - Returns the existing `composeWebsiteSnapshot()` projection (same shape as `/preview`) with `Cache-Control: private, no-store, max-age=0`, `Pragma: no-cache`, and `X-Robots-Tag: noindex, nofollow, noarchive`.
   - **Does not** return raw Supabase Storage signed URLs.
4. **`GET /v1/public/website-previews/assets/:assetId`** (authenticated by preview session token):
   - Rechecks session validity, tenant/website scoping, and live asset eligibility/revocation.
   - Streams raw image bytes (`image/jpeg`, `image/png`, `image/webp`) with `private, no-store, max-age=0`, `nosniff`, `inline`, and `X-Robots-Tag: noindex, nofollow, noarchive`.
5. **Optional `POST /v1/institutes/:instituteId/website/preview-sessions/:id/revoke`:** Immediate invalidation on CRM sign-out or role change.

## 4. `WEB-CRM-11` Integration Contract (Target)

| Concern | Contract |
| --- | --- |
| Entry point | `GET /preview/launch?ticket=<one-time-opaque-ticket>` → `303` to `/preview` after `HttpOnly` cookie exchange |
| Auth lifecycle | One-time ticket (≤ 2 min TTL) → session cookie (10–15 min TTL, revocable). No CRM bearer/refresh tokens in URLs or client JS |
| Supported pages | `/preview`, `/preview/about`, `/preview/courses`, `/preview/courses/[slug]`, `/preview/faculty`, `/preview/achievements`, `/preview/contact` |
| Saved draft refresh | CRM reloads the preview iframe or triggers navigation; server fetches fresh `GET /v1/public/website-previews/current` (`no-store`) — **saved drafts only** (no unsaved editor state sync claimed) |
| Draft media | Same-origin `/api/preview-assets/[assetId]` streaming from backend preview asset endpoint (`private, no-store`) |
| Viewport control | Controlled by CRM iframe container width/height (no simulator toolbar inside `studentconnect-website`) |
| Embedding | `CSP: frame-ancestors` restricted to explicit `CRM_PREVIEW_ALLOWED_ORIGINS` env list on `/preview/**` only (**note:** `next.config.ts` `headers()` evaluates env vars at `next build` time; use build-time env or runtime middleware header during `WEB-CRM-11`) |
| Auth failure / expiry | Renders neutral non-indexable `PreviewStatusScreen` (never falls back to published site) |
| Deployment prerequisites | Shared preview origin over HTTPS (required for `Secure; SameSite=None; Partitioned` cookies) + `CRM_PREVIEW_ALLOWED_ORIGINS` configured |

## 5. Verification Results

- **Unit tests (`npm test`):** **80/80 pass** (8 new tests in `src/features/preview/preview.test.ts` + updated `seo.test.ts` asserting `Disallow: /preview/`).
- **TypeScript (`npm run typecheck`):** Pass (0 errors).
- **ESLint (`npm run lint`):** Pass (0 errors, 0 warnings).
- **Production build (`npm run build`):** Pass (`/preview` and `/preview/[...slug]` dynamic `ƒ`).
- **Live `next start` verification (isolated stub backend + `http.request` with real `Host` headers):**
  - `/preview`, `/preview/about`, and `/preview/courses/alpha-math?token=fake&access_token=evil&slug=alpha-academy` all returned `200`, `Cache-Control: private, no-store, max-age=0`, `Pragma: no-cache`, `X-Robots-Tag: noindex, nofollow, noarchive`, `Referrer-Policy: no-referrer`, `Content-Security-Policy: frame-ancestors 'none'`, `<meta name="robots" content="noindex, nofollow, noarchive"/>`, and neutral `data-preview-status="unconfigured"` without echoing tenant name or query params inside `<main>`.
  - Public `/` returned `200` with **no** `X-Robots-Tag` or `Content-Security-Policy` headers; unknown host returned `404` without tenant leakage.
  - `/robots.txt` emitted `Disallow: /preview/` and canonical `Sitemap:`; `/sitemap.xml` excluded `/preview`.
  - Confirmed `next.config.ts` `headers()` does **not** re-read `CRM_PREVIEW_ALLOWED_ORIGINS` at `next start` runtime (must be set at `next build` time or moved to a runtime header handler when `WEB-CRM-11` lands).
  - Live `http://localhost:4000` backend health check returned `200`, and `GET /v1/public/websites/resolve?hostname=nonexistent-web-fe-08.example.com` returned `404`.
- **Not verified (blocked on missing backend preview-session endpoints):** Live authenticated draft rendering, saved-draft refresh parity in browser, and cross-app CRM iframe launch.

## 6. Readiness for `WEB-FE-09`

- **Public website (`WEB-FE-01`–`WEB-FE-07` + fail-closed `WEB-FE-08` foundation):** Clean, verified, and unblocked for Vercel wildcard/custom domain deployment in `WEB-FE-09`.
- **Remaining blocked work:** Wiring `authorizePreviewRequest()` to the approved backend preview-session exchange, adding `/api/preview-assets/[assetId]`, and completing live browser visual-parity checks against an authorized draft website depend on backend contract approval and `WEB-CRM-11`.
- **Git status:** All changes left uncommitted and unpushed on `feature/web-fe-08-draft-preview` per user instruction.
