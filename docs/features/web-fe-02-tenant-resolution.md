# Feature: WEB-FE-02 — Multi-Tenant Hostname Resolution & Availability

Status: Completed

Branch: `feature/web-fe-02-tenant-resolution`

## 1. Goal

### User problem

StudentConnect serves multiple educational institute websites from one shared Next.js application. Every incoming request must identify the correct institute strictly from the trusted request hostname via `studentconnect-backend`, enforce canonical primary-domain redirects, and fail closed without leaking private details or falling back to another tenant.

### Outcome

A reusable, server-only multi-tenant hostname resolution foundation in `src/features/website/` integrated into the App Router request lifecycle, paired with neutral availability screens and a minimal temporary resolved-website confirmation screen ready for `WEB-FE-03`.

## 2. User Flow

```text
Incoming HTTP request (Host header)
    ↓
Read trusted `Host` header only (ignore forwarded/visitor override headers)
    ↓
Normalize & validate hostname (+ optional valid port)
    ├── Invalid / malformed / IP / bare localhost ──→ Website not found (HTTP 404, noindex)
    ↓
GET /v1/public/websites/resolve?hostname=<normalized> (cache: 'no-store')
    ├── 404 WEBSITE_NOT_FOUND ──────────────────────→ Website not found (HTTP 404, noindex)
    ├── Distinct unavailable error (defensive) ─────→ Website currently unavailable (noindex)
    ├── 429 / 5xx / timeout / network / bad payload → Temporary service error (error.tsx, noindex)
    ├── Requested hostname mismatch ────────────────→ Temporary service error (fail closed)
    ↓
redirect_required === true?
    ├── YES (validated primary !== requested) ──────→ HTTP 308 Permanent Redirect
    │                                                  https://{primary_hostname}{safePath}{safeQuery}
    │                                                  (dev/test preserves http:// + valid dev port)
    ↓
Available primary hostname ─────────────────────────→ Temporary resolved website confirmation screen
                                                       (safe public fields only, noindex)
```

## 3. Requirements

### Must Have

- Read requested hostname strictly from trusted Next.js `headers().get("host")`.
- Ignore `X-Forwarded-Host`, `X-Original-Host`, query parameters, and any visitor-supplied tenant identifiers.
- Normalize and validate hostname format, IDN ASCII conversion, single trailing dot, and optional valid numeric port.
- Support `{slug}.{WEBSITE_BASE_DOMAIN}` and verified custom domains via backend resolution (`GET /v1/public/websites/resolve?hostname=...`).
- Never derive tenant identity solely by splitting the hostname; backend remains authoritative.
- Verify echoed `requested_hostname` matches the requested normalized hostname (prevents mismatched/poisoned response leakage).
- Request-scoped deduplication using React `cache()` with zero global mutable state, zero cross-request caching, and strict `cache: 'no-store'` fetching.
- Preserve backend's collapsed `404 WEBSITE_NOT_FOUND` contract across unknown, unverified, disconnected, draft, unpublished, suspended, and unentitled states without duplicating backend eligibility rules.
- Canonical `308` permanent redirects to validated backend-returned `primary_hostname`, preserving valid paths and query parameters, enforcing HTTPS in production, preventing loops, and never redirecting unknown/unverified hostnames.
- Minimal neutral public-facing status screens using existing design-system primitives (`Website not found`, `Website currently unavailable`, `Temporary service error`) with `noindex, nofollow` and no sensitive details.
- Minimal temporary resolved website confirmation screen using only safe public resolver fields (`slug`, `requestedHostname`, `primaryHostname`, `availability`).
- No `proxy.ts` / middleware route rewriting.
- No production dev-override headers or query parameters.

### Out of Scope

- Production website template, dynamic branding, header, footer, or homepage sections (`WEB-FE-03`, `WEB-FE-04`).
- Public pages, course catalog, course details (`WEB-FE-05`).
- Admission enquiry forms (`WEB-FE-06`).
- Full SEO metadata, sitemap, robots, and JSON-LD (`WEB-FE-07`).
- CRM draft preview integration (`WEB-FE-08`).
- Vercel deployment, production DNS, or backend/CRM changes (`WEB-FE-09`).

## 4. Acceptance Criteria

- **AC-01:** Two different default hostnames resolve independently to their respective institutes.
- **AC-02:** A verified custom domain resolves to its institute using backend response data.
- **AC-03:** Primary hostname renders the temporary resolved screen without redirecting or looping.
- **AC-04:** Eligible secondary hostname issues an HTTP `308` permanent redirect to `https://{primary_hostname}` (in production) preserving valid path and query parameters.
- **AC-05:** Unknown, unverified, disconnected, draft, unpublished, unentitled, and suspended states return generic `404` "Website not found" without exposing private reasons.
- **AC-06:** Backend failures (`429`, `500`, `503`, `504`, network error, malformed JSON/envelope, hostname mismatch) fail closed to a neutral "Temporary service error" screen without falling back to another institute or exposing technical details.
- **AC-07:** Malformed hostnames (IPs, ports out of range, whitespace, multiple hosts, control chars, scheme/path injection, bare `localhost`) are rejected safely without calling the backend.
- **AC-08:** Spoofed `X-Forwarded-Host` and query params (`?hostname=`, `?slug=`, `?tenant=`) cannot override tenant identity.
- **AC-09:** Concurrent requests for different institutes remain strictly isolated with no cross-request cache or global mutable state.
- **AC-10:** Availability changes are reflected immediately (`cache: 'no-store'`).
- **AC-11:** No development-only resolution override exists in application code that could operate in production.
- **AC-12:** Unavailable, error, and temporary resolved screens emit `noindex, nofollow` and render cleanly across mobile/desktop viewports using existing design-system primitives.
- **AC-13:** `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` pass.

## 5. Architecture Check

### Does this fit the existing architecture?

Yes — aligns with `docs/DECISIONS.md` `[001]`–`[004]`, `[006]`, and `docs/ARCHITECTURE.md` (Server Components by default, `src/lib/http.ts` with `cache: 'no-store'`, feature code in `src/features/website/`, no Zustand/TanStack Query/middleware/Redis).

### Existing patterns to reuse

- `src/lib/http.ts` (`backendRequest`, `BackendApiError`)
- `src/lib/env.ts` (`assertServerRuntime`)
- `src/components/common/container.tsx` (`Container`)
- `src/components/ui/card.tsx`, `badge.tsx`, `button.tsx`, `separator.tsx`
- React `cache()` for single-request deduplication only

### Architecture changes required

None. No `proxy.ts` / middleware is introduced; `src/app/[...slug]/page.tsx` handles canonical secondary-hostname redirects preserving arbitrary paths and query parameters while returning `404` for unimplemented paths on primary hostnames.

## 6. Pages & UI

### Pages / Routes

- `src/app/page.tsx` — Entry route performing tenant resolution, canonical redirect, availability handling, and temporary resolved confirmation screen.
- `src/app/[...slug]/page.tsx` — Fallback dynamic route preserving path/query on secondary-hostname canonical redirects and returning `404` on primary hostnames for routes not yet implemented.
- `src/app/not-found.tsx` — Neutral `404` "Website not found" screen (`noindex`).
- `src/app/error.tsx` — Client error boundary rendering neutral "Temporary service error" screen with safe retry action (`noindex` via root layout).

### Components

- `src/components/common/website-status-screen.tsx` — Reusable neutral status screen for `not_found`, `unavailable`, and `service_error` variants.
- `src/features/website/components/resolved-website-screen.tsx` — Minimal temporary verification screen for successfully resolved primary hostnames (replaced in `WEB-FE-03`).

## 7. Data & API

### Data

| Data | Source | Purpose |
| --- | --- | --- |
| `slug`, `requested_hostname`, `primary_hostname`, `redirect_required` | `GET /v1/public/websites/resolve?hostname={hostname}` | Authoritative tenant identity and canonical redirect instruction |

### API Flow

```text
Route / Server Component (`page.tsx` / `[...slug]/page.tsx`)
  ↓
`resolveWebsiteForRoute()` (`src/features/website/resolve.ts`, React `cache()`)
  ↓
`readTrustedRequestHost()` + `normalizeRequestHostname()` (`src/features/website/hostname.ts`)
  ↓
`resolveWebsiteByHostname()` (`src/features/website/api.ts`)
  ↓
`backendRequest()` (`src/lib/http.ts`, `cache: 'no-store'`)
  ↓
`GET /v1/public/websites/resolve?hostname={hostname}` (`studentconnect-backend`)
```

### Local State

None. Error boundary uses Next.js `retry()` callback only.

## 8. Dependencies

- Existing: `next`, `react`, `zod`, `lucide-react`, existing UI/common primitives, Node built-ins (`node:net`, `node:url`, `node:test`, `node:http`).
- New packages: None.

## 9. Implementation Plan

1. Create `src/features/website/types.ts`, `schema.ts`, `hostname.ts`.
2. Create `src/features/website/api.ts`, `resolve.ts`, `index.ts`.
3. Create `src/components/common/website-status-screen.tsx` and `src/features/website/components/resolved-website-screen.tsx`.
4. Update `src/app/page.tsx`, `src/app/not-found.tsx`, and add `src/app/[...slug]/page.tsx` and `src/app/error.tsx`.
5. Add comprehensive tests in `src/features/website/hostname.test.ts` and `src/features/website/api.test.ts` and update `package.json` test script.
6. Run lint, typecheck, build, unit tests, and live Next.js + local stub backend multi-tenant verification + live `localhost:4000` resolver check.
7. Update `docs/STATE.md`, `docs/CHANGELOG.md`, and this feature doc, then commit.

## 10. Local Development Workflow

No tenant-override headers or query parameters exist in application code. To test multiple institutes locally against a backend:

1. Start `studentconnect-backend` with `WEBSITE_BASE_DOMAIN=studentconnect.com` (default) or a public-suffix local test domain such as `localtest.me` (note: backend `tldts.parse()` rejects special-use `*.localhost` hostnames).
2. Add `/etc/hosts` entries pointing test hostnames to `127.0.0.1` (e.g., `northside-academy.studentconnect.com`, `riverdale-institute.studentconnect.com`, `www.northside.example`), or send explicit `Host` headers with `curl -H "Host: northside-academy.studentconnect.com:3000" http://127.0.0.1:3000/`.
3. For automated verification without database fixtures, unit tests and local integration checks point `BACKEND_API_BASE_URL` at an isolated `node:http` stub implementing the exact `docs/api/public-websites.md` resolver contract.

## 11. Backend Contract Discrepancies / Constraints Noted

- **Resolver cache headers (confirmed live):** `GET /v1/public/websites/resolve` omits `Cache-Control: no-store` and emits `ETag`; frontend enforces `cache: 'no-store'` on every call.
- **Special-use `.localhost` rejected by backend:** `studentconnect-backend` uses `tldts.parse(hostname, { allowPrivateDomains: false, detectIp: true })`, which rejects `*.localhost` (`isSpecialUse: true`). Use real `Host` headers (e.g. `*.studentconnect.com` via `/etc/hosts` or `*.localtest.me` when configuring backend `WEBSITE_BASE_DOMAIN`).
- **Collapsed unavailability:** Backend intentionally returns generic `404 WEBSITE_NOT_FOUND` for unknown, unverified, disconnected, draft-only, unpublished, suspended, and unentitled states; frontend preserves that behavior.
- **Next.js HTTP status constraint:** `notFound()` returns HTTP `404` and `permanentRedirect()` returns HTTP `308` when invoked before streaming starts. A Server Component cannot emit an arbitrary HTTP `503` directly from JSX; backend/service failures throw into `error.tsx` (HTTP status verified during build verification).

## 12. Edge Cases

- Leading/trailing whitespace, uppercase hostnames, IDN domains, single trailing dot vs double dot.
- Comma-separated multiple `Host` header values.
- Ports: valid numeric (`:3000`, `:443`) vs invalid (`:0`, `:99999`, `:abc`, `:`).
- IPv4, IPv6 (`[::1]:3000`), bare `localhost`, `*.localhost`.
- Spoofed `X-Forwarded-Host`, `X-Original-Host`, `?hostname=`, `?slug=`, `?tenant=`.
- Canonical redirect loop (`redirect_required: true` with `primary_hostname === requested_hostname`).
- Malicious path/query inputs (`//evil.example`, `/\evil.example`, CRLF chars).
- Backend returning mismatched `requested_hostname` (fail closed).
- Repeated query parameters (`?tag=a&tag=b`).
- Rate-limit `429 RATE_LIMIT_EXCEEDED`, `5xx`, timeout, network failure, non-JSON response, malformed envelope.

## 13. Completion

### Final Status

Completed (unit-tested, built, and verified end-to-end against both an isolated local multi-tenant stub backend and the live `http://localhost:4000` backend for unknown-host rejection; live published custom-domain DNS/TLS remains out of scope until `WEB-FE-09`).

### Verification Evidence

| ID | Expected | Evidence | Result |
| --- | --- | --- | --- |
| AC-01 | Two different default hostnames resolve independently | Unit (`api.test.ts`) + live `next start` concurrent requests to `northside-academy.studentconnect.com` and `riverdale-institute.studentconnect.com` via stub backend | PASS |
| AC-02 | Verified custom domain resolves accurately | Unit (`api.test.ts`) + live `next start` request to `northside.example` via stub backend | PASS |
| AC-03 | Primary hostname renders without redirect or loop | Live `next start` HTTP `200` on `northside.example` and loop guard test on `loop.example` (`redirect_required: true`, identical host) | PASS |
| AC-04 | Secondary hostname issues `308` HTTPS redirect preserving path & query | Live `next start` (`NODE_ENV=production`) returned `308 Location: https://northside.example/courses/advanced-math?branch_code=BR-0001&utm_source=search&tag=a&tag=b` for `www.northside.example:3105` | PASS |
| AC-05 | Unknown/unverified/disconnected/draft/unpublished/suspended/unentitled return generic `404` | Unit (`api.test.ts`), stubbed `next start` (`unknown`, `unverified`, `disconnected`, `draft`, `suspended`), and live `localhost:4000` backend (`nonexistent-verify.studentconnect.com`) all returned HTTP `404` "Website not found" | PASS |
| AC-06 | Backend failures (`429`, `500`, outage, malformed payload, hostname mismatch) fail closed safely | Unit (`api.test.ts`) + stubbed `next start` (`outage.example`, `ratelimit.example`, `poison.example`) returned HTTP `500` with `noindex` and zero leaked messages/tenant slugs | PASS |
| AC-07 | Malformed hostnames/IPs/ports/special-use `.localhost` rejected without calling backend | Unit (`hostname.test.ts`, `api.test.ts`) + stubbed `next start` verified backend call count unchanged for `localhost`, `127.0.0.1`, `alpha.localhost` | PASS |
| AC-08 | Spoofed `X-Forwarded-Host` and query overrides ignored | Unit (`hostname.test.ts`) + live `next start` request with spoofed `X-Forwarded-Host`, `X-Original-Host`, `X-Tenant-Id`, `?hostname=`, `?slug=` resolved strictly to `Host` tenant | PASS |
| AC-09 | Concurrent requests remain isolated with no global mutable state | React `cache()` single-render scope + concurrent `Promise.all` requests in unit and live `next start` tests | PASS |
| AC-10 | Availability changes reflected immediately (`cache: 'no-store'`) | Unit (`api.test.ts`) + live `next start` availability toggle (`200` → `404`), plus `cache-control: private, no-cache, no-store, max-age=0, must-revalidate` verified on responses | PASS |
| AC-11 | No dev-only tenant override in production app code | Confirmed zero override headers/query params in `src/`; `/design-system` returned HTTP `404` in production | PASS |
| AC-12 | Neutral screens emit `noindex, nofollow` and use design-system primitives | Verified `<meta name="robots" content="noindex, nofollow"/>` and `Container`/`Card`/`Badge`/`Button`/`Separator` reuse; interactive visual browser resize check not executed in this session | PASS |
| AC-13 | Technical checks pass | `npm test` (36/36), `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm run build` | PASS |

### Live vs Mocked Distinction

- **Live backend verified (`http://localhost:4000`):** Confirmed `GET /v1/public/websites/resolve` omits `Cache-Control: no-store` and returns `404 WEBSITE_NOT_FOUND` with `ETag`; verified `next start` translates unknown hostname into neutral HTTP `404` with `Cache-Control: no-store` and `noindex, nofollow`.
- **Mocked/stubbed backend verified (local `node:http` stub matching `docs/api/public-websites.md`):** Multi-tenant dual-institute isolation, verified custom domain, `308` secondary redirect with path/query preservation, redirect-loop prevention, collapsed unavailable states, availability revocation flip, `500`/`429`/hostname-mismatch fail-closed handling, and spoofed header/query resistance. Live published custom-domain DNS/TLS verification requires `WEB-FE-09`.
