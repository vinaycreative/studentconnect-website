# Feature: WEB-FE-08 — Secure Draft Preview Rendering

Status: Blocked (awaiting approved cross-app preview auth & draft media contracts)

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

### Missing Contracts (Blockers)

1. **No cross-app preview ticket / session exchange endpoint:**
   - `studentconnect-website` has no CRM session/login and runs on a separate origin (`*.studentconnect.com` / custom domain) from `studentconnect-crm`.
   - Passing a CRM access token in a URL query parameter is prohibited (leaks via Referer/logs/history and grants broad CRM permissions beyond preview).
   - Relying on an unguessable URL alone is prohibited.
   - Building a duplicate authentication system in `studentconnect-website` is out of scope.
2. **No preview-session-scoped draft asset streaming endpoint:**
   - Current `asset_previews` contains 60-second signed Supabase Storage URLs directly. During multi-page preview navigation, signed URLs expire after 60s and expose the storage host to the browser rather than streaming privately through a revocation-checking endpoint.
3. **No approved frame-ancestor origin policy:**
   - No `CRM_PREVIEW_ALLOWED_ORIGINS` environment contract exists yet to scope `Content-Security-Policy: frame-ancestors` strictly to the preview surface without relaxing framing globally.

Per `WEB-FE-08` instructions and `docs/AI_RULES.md`, **no insecure workaround, publicly accessible `/preview` route, or token-in-URL shortcut was implemented**. Existing public routes (`WEB-FE-01`–`WEB-FE-07`) remain untouched and unaffected.

## 2. Proposed Minimal Backend Contract (For Approval)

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

## 3. Selected Future Rendering Architecture (Once Approved)

Once the backend endpoints above are approved and implemented:

- **Single shared renderer:** Add a tiny snapshot-to-`PublicWebsiteConfig` / `PublicPagePayload` adapter in `src/features/preview/` feeding the exact existing `WebsiteTemplateShell`, `SectionRenderer`, `CourseCatalogView`, `CourseDetailView`, and `ContactDetailsBand` — zero duplicate UI hierarchy.
- **Minimal `previewMode?: boolean` prop:**
  - Displays a compact neutral top banner (`Draft preview — submissions and external actions disabled`).
  - Renders `AdmissionEnquiryForm` visually intact with submission disabled (`POST /api/enquiries` blocked) and `AttributionCapture` skipped.
  - Renders `tel:`, `mailto:`, WhatsApp, social, and map links inert (no external side effects).
  - Keeps internal preview navigation under `/preview`, `/preview/about`, `/preview/courses`, `/preview/courses/[slug]`, `/preview/faculty`, `/preview/achievements`, `/preview/contact` preserving preview cookie authorization without falling back to published content.
- **SEO & caching:** All `/preview/**` responses return `Cache-Control: private, no-store, max-age=0`, `Pragma: no-cache`, `X-Robots-Tag: noindex, nofollow, noarchive`, `robots: { index: false, follow: false, noarchive: true }`, no public canonical URL, and are excluded from `/sitemap.xml` and `/robots.txt` (`Disallow: /preview/`).
- **Framing policy:** Emit `Content-Security-Policy: frame-ancestors <CRM_PREVIEW_ALLOWED_ORIGINS>` strictly on `/preview/**` routes (never globally on public pages).

## 4. `WEB-CRM-11` Integration Contract (Target)

| Concern | Contract |
| --- | --- |
| Entry point | `GET /preview/launch?ticket=<one-time-opaque-ticket>` → `303` to `/preview` after `HttpOnly` cookie exchange |
| Auth lifecycle | One-time ticket (≤ 2 min TTL) → session cookie (10–15 min TTL, revocable). No CRM bearer/refresh tokens in URLs or client JS |
| Supported pages | `/preview`, `/preview/about`, `/preview/courses`, `/preview/courses/[slug]`, `/preview/faculty`, `/preview/achievements`, `/preview/contact` |
| Saved draft refresh | CRM reloads the preview iframe or triggers navigation; server fetches fresh `GET /v1/public/website-previews/current` (`no-store`) — **saved drafts only** (no unsaved editor state sync claimed) |
| Draft media | Same-origin `/api/preview-assets/[assetId]` streaming from backend preview asset endpoint (`private, no-store`) |
| Viewport control | Controlled by CRM iframe container width/height (no simulator toolbar inside `studentconnect-website`) |
| Embedding | `CSP: frame-ancestors` restricted to explicit `CRM_PREVIEW_ALLOWED_ORIGINS` env list on `/preview/**` only |
| Auth failure / expiry | Renders neutral non-indexable "Preview session expired or unavailable" screen (`401`/`403`, never falls back to published site) |
| Deployment prerequisites | Shared preview origin over HTTPS (required for `Secure; SameSite=None; Partitioned` cookies) + `CRM_PREVIEW_ALLOWED_ORIGINS` env configured |

## 5. Readiness for `WEB-FE-09`

- **Public website (`WEB-FE-01`–`WEB-FE-07`):** Complete, clean, verified, and merged on `features/website` (`2936f7d`). Does **not** depend on `WEB-FE-08` to deploy and verify Vercel wildcard/custom domains in `WEB-FE-09`.
- **Blocked work:** `WEB-FE-08` implementation and `WEB-CRM-11` iframe integration remain blocked until the proposed preview-session & draft-asset contracts above are approved and implemented in `studentconnect-backend`.
- **Code/verification status:** Zero source files modified in `studentconnect-website`, `studentconnect-crm`, or `studentconnect-backend`; documentation-only change on `feature/web-fe-08-draft-preview` (uncommitted per user instruction).
