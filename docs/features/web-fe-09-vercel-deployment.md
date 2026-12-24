# Feature: WEB-FE-09 — Vercel Deployment & Custom Domain Integration

Status: Ready for infrastructure provisioning (code & build verified; live Vercel project, DNS, and production deployment require provider access & human approval)

Branch: `feature/web-fe-09-vercel-deployment`

## 1. Existing Deployment Discovery

Inspected `studentconnect-website` (and `studentconnect-backend` read-only):

- **Framework & runtime:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `^5`, Tailwind CSS `4.3.3`, Node.js `v24.5.0` / npm `11.19.1` locally.
- **No `vercel.json` needed:** Vercel natively detects Next.js (`npm install`, `npm run build`, App Router dynamic Route Handlers & SSR). No Docker containers, reverse proxies, custom servers, or extra hosting layers are introduced.
- **Local Vercel CLI / link state:** `vercel` CLI is **not installed** and `.vercel/` does **not exist** in this workspace. No remote deployment or DNS mutation was performed.
- **Static vs. dynamic safety:** All **15** route files in `src/app/` explicitly export `export const dynamic = "force-dynamic"`. `next.config.ts` keeps `cacheComponents: false`, `partialPrefetching: false`, `images: { unoptimized: true }`, and `poweredByHeader: false`.
- **No `NEXT_PUBLIC_*` secrets:** Grep across `src/`, `.env.example`, and `next.config.ts` confirms zero `NEXT_PUBLIC_` variables and zero `VERCEL_*` credentials in `studentconnect-website`.
- **Backend Vercel integration (`studentconnect-backend/src/modules/websites/vercel-client.ts`):** Authoritative for custom domain lifecycle using backend-only `VERCEL_API_TOKEN`, `VERCEL_TEAM_ID`, and `VERCEL_WEBSITE_PROJECT_ID` (`GET /v9/projects/:id/domains/:host`, `POST /v10/projects/:id/domains`, `POST /v9/projects/:id/domains/:host/verify`, `GET /v6/domains/:host/config?strict=true`, `DELETE /v9/projects/:id/domains/:host`).
- **Minor hygiene observation (non-blocking):** Five unused Create Next App starter SVGs remain in `public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`). None are referenced in `src/`.

## 2. Single Shared Vercel Project Configuration

Provision **one** Vercel project for `studentconnect-website` (never one project per institute):

| Setting | Value |
| --- | --- |
| Framework Preset | Next.js (auto-detected) |
| Root Directory | Repository root (`.`) |
| Install Command | `npm ci` (or default `npm install`) |
| Build Command | `npm run build` |
| Node.js Version | `22.x` or `24.x` LTS (supported by Next.js `16.5.3` & local `v24.5.0`) |
| Production Branch | Approved release branch (confirm before enabling auto-deploy) |
| `vercel.json` | Intentionally omitted (native Vercel Next.js defaults suffice) |

Supported runtime features verified in production build (`npm run build`):

- Dynamic SSR public routes: `/`, `/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, `/contact`, `/[...slug]`
- Dynamic SEO Route Handlers: `/sitemap.xml`, `/robots.txt`
- Server-side API Route Handlers: `POST /api/enquiries`, `GET /api/website-assets/[assetId]`
- Fail-closed draft preview routes: `/preview`, `/preview/[...slug]`
- Dev-only showcase: `/design-system` (returns HTTP `404` when `NODE_ENV === "production"`)

## 3. Environment Variables

Configure these strictly in Vercel Project Settings → Environment Variables (never commit secrets):

| Variable | Required | Scope | Notes |
| --- | --- | --- | --- |
| `BACKEND_API_BASE_URL` | **Yes** | Server-only (Prod / Preview) | Production/staging backend origin, no trailing slash or `/v1`. Validated by `src/lib/env.ts` (`http:`/`https:`, no credentials/query/hash). |
| `BACKEND_API_TIMEOUT_MS` | No | Server-only | Defaults to `10000` (range `1000`–`30000`). |
| `WEBSITE_BASE_DOMAIN` | No | Server-only | Defaults to `studentconnect.com`. Used for local/environment parity; backend remains authoritative for tenant resolution. |
| `CRM_PREVIEW_ALLOWED_ORIGINS` | No | Build-time (`next.config.ts`) | Comma-separated `https://` CRM origins allowed to frame `/preview/**`. Unset defaults to `frame-ancestors 'none'`. **Must be set before `next build`** because `next.config.ts` `headers()` is evaluated at build time. |

**Backend-only credentials (MUST NOT be added to `studentconnect-website`):**
`VERCEL_API_TOKEN`, `VERCEL_TEAM_ID`, `VERCEL_WEBSITE_PROJECT_ID` belong exclusively in `studentconnect-backend`.

## 4. Default Subdomains (`*.studentconnect.com`) & Wildcard DNS

Default institute hostname pattern: `{instituteSlug}.studentconnect.com`.

- Attach `*.studentconnect.com` **once** to the single shared Vercel project — never register each institute subdomain individually.
- Protected slugs enforced by backend `websiteSlugSchema` (`website-domains.service.ts`): `www`, `api`, `crm`, `student`, `admin`, `app`, `auth`, `mail`, `support`, `web`, `status`, `staging`, `dev`, `assets`, `cdn`, `preview`.
- Reserved domains enforced by backend `WEBSITE_RESERVED_DOMAINS`: default `crm.studentconnect.com,student.studentconnect.com,api.studentconnect.com`.

### Wildcard DNS & TLS Prerequisites (Manual — Requires DNS Approval)

1. **Do NOT replace existing nameservers or DNS records** for `studentconnect.com` without explicit infrastructure approval — preserve existing `crm`, `student`, `api`, `www`, email (`MX`, `TXT`, `SPF`, `DKIM`, `DMARC`), and verification records.
2. Add `*.studentconnect.com` in **Vercel Project → Settings → Domains** and follow the **exact provider-generated instructions** Vercel outputs:
   - **Option A (Vercel Nameservers — recommended by Vercel):** Simplest automatic wildcard TLS (`*.studentconnect.com`) via automated DNS-01 ACME renewal, **only after** importing/verifying every existing DNS record (CRM, Student Portal, API, email) first.
   - **Option B (External DNS Provider, e.g., Cloudflare / Route 53):** Keep existing nameservers and follow Vercel's DNS-01 ACME challenge verification instructions for wildcard SSL issuance plus the exact routing record Vercel displays. Do not guess IP/CNAME values ahead of Vercel project creation.
3. Verify no wildcard conflict hijacks existing explicit subdomains (explicit records for `api`, `crm`, `student`, email take precedence in DNS, and backend rejects reserved slugs regardless).
4. **Vercel Plan Prerequisite:** Multi-tenant wildcard SSL and large-scale custom domains require a **Vercel Pro or Enterprise** plan.

## 5. Custom Domain Integration (Backend-Authoritative)

`studentconnect-website` contains **no** domain registry, DNS verification logic, or Vercel API calls:

- Root domains, `www` subdomains, and approved custom subdomains are managed solely by `studentconnect-backend` via `vercel-client.ts`.
- On every request, `src/features/website/resolve.ts` reads the trusted HTTP `Host` header (never `X-Forwarded-Host` or visitor-supplied params) and calls `GET /v1/public/websites/resolve?hostname=<host>` with `cache: "no-store"`.
- On Vercel, the incoming `Host` header matches the client-requested domain (not the internal `.vercel.app` deployment URL).
- Unverified, pending, disconnected, unentitled, unpublished, or suspended domains return collapsed `404 WEBSITE_NOT_FOUND` from the backend and render the neutral non-indexable not-found screen.
- **Backend compatibility note:** Backend `httpsReady()` (`domain-verification.service.ts`) issues `HEAD /` over port `443` and checks `status < 300 || status >= 400`. Primary custom domains serve `200` once published/verified; secondary redirecting hostnames serve `308` (intentional redirect to primary).

## 6. HTTPS, Canonical Redirects & Deployment URL Safety

- **HTTPS enforcement:** Vercel terminates TLS and redirects HTTP→HTTPS automatically. `buildCanonicalRedirectUrl()` always emits `https://` destinations in production with loop protection (`primaryHostname !== requestedHostname`), path/query sanitization, and `308` permanent redirects.
- **Vercel-generated URLs (`*.vercel.app`):** Backend does not associate institute tenants with `*.vercel.app` deployment hosts, so requests return neutral `404` with root `robots: { index: false, follow: false }`. Never configure a fallback institute.
- **Dev-only routes:** `/design-system` calls `notFound()` whenever `NODE_ENV === "production"`.
- **Canonical metadata:** Uses backend-authoritative `effective_primary_hostname` strictly (never hardcoded hosts or `*.vercel.app`).

## 7. Caching, Tenant Isolation & Backend Connectivity

- **HTML routes:** All 15 App Router pages/handlers export `dynamic = "force-dynamic"`, producing `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` (verified locally via `next start`).
- **Backend fetches:** `src/lib/http.ts` enforces `cache: "no-store"` with `AbortSignal.timeout(BACKEND_API_TIMEOUT_MS)` and preserves upstream `x-request-id` on `BackendApiError` (no secrets or PII logged).
- **Media proxy (`GET /api/website-assets/[assetId]`):** Streams only allow-listed image MIME types (`image/jpeg`, `image/png`, `image/webp`) with `Cache-Control: no-store, max-age=0`, `X-Content-Type-Options: nosniff`, `X-Robots-Tag: noindex, nofollow`, and `redirect: "error"`.
- **Enquiry proxy (`POST /api/enquiries`):** Enforces `no-store`, 32 KiB limit, trusted `Host` resolution, server-side `attribution.hostname` overwrite, and safe error mapping.
- **Known rate-limit note (deployment-dependent):** Requests proxied through `POST /api/enquiries` arrive at `studentconnect-backend` from Vercel serverless egress IPs rather than visitor IPs, sharing backend `req.ip` rate-limit buckets until a trusted proxy/IP-forwarding contract is approved.
- **Known backend header note:** `GET /v1/public/websites/resolve` omits `Cache-Control: no-store` and returns `ETag`; `studentconnect-website` mitigates this via `cache: "no-store"`.
- **Preview routes (`/preview`, `/preview/[...slug]`):** Emit `Cache-Control: private, no-store, max-age=0`, `Pragma: no-cache`, `X-Robots-Tag: noindex, nofollow, noarchive`, `Referrer-Policy: no-referrer`, and scoped `Content-Security-Policy: frame-ancestors`. Still **fail-closed** (`unconfigured`) until backend preview-session exchange & draft-asset streaming endpoints are implemented (`WEB-FE-08`).

## 8. Rollback & Diagnostics

- **Application rollback:** In Vercel Dashboard → Deployments, promote the previous known-good production deployment (`Instant Rollback`). Zero database migrations or stateful caches live in `studentconnect-website`.
- **Custom domain rollback:** Managed strictly in CRM / `studentconnect-backend` (disconnection immediately stops resolution via `no-store` backend checks).
- **Diagnostics:** Use Vercel Runtime Logs / Function Logs alongside backend `x-request-id` correlation. No credentials, bearer tokens, or enquiry PII are logged by `studentconnect-website`.

## 9. Verification Results (Local — No Live Vercel Deployment Performed)

- **`npm test`:** **80/80 pass**
- **`npm run typecheck`:** Pass (0 errors)
- **`npm run lint`:** Pass (0 errors, 0 warnings)
- **`npm run build`:** Pass (all dynamic routes `ƒ` built cleanly)
- **Live local `next start` production header & safety audit (isolated stub backend + real `Host` headers):**
  - Available tenant `/` returns `200`, `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`, `x-powered-by` omitted (`poweredByHeader: false`).
  - Secondary hostname redirects `308` to `https://<primary>/...` preserving valid path & query string.
  - Vercel-like unknown host (`preview-abc.vercel.app`) returns `404` with `noindex, nofollow` and zero institute leakage.
  - `/design-system` returns `404` in production (`NODE_ENV=production`).
  - `/preview` returns `200` with `private, no-store, max-age=0`, `noindex, nofollow, noarchive`, `no-referrer`, and `frame-ancestors 'none'`.
  - `/robots.txt` emits `Disallow: /preview/` and canonical `Sitemap:`; `/sitemap.xml` excludes `/preview` and emits `Cache-Control: no-store, max-age=0`.
- **Live `http://localhost:4000` backend:** `/health` returned `200`; unknown-host `/v1/public/websites/resolve` returned `404`.
- **NOT verified (requires Vercel account, DNS access, and approved prod backend):** Live Vercel deployment URL, live TLS certificates, real `*.studentconnect.com` wildcard routing, real verified custom domain routing, live production backend connectivity, live test enquiry row in CRM, and live `WEB-CRM-11` iframe launch.

## 10. Outstanding Manual Infrastructure Actions

1. Confirm Vercel team/plan (**Pro** or **Enterprise** recommended for wildcard SSL & custom domains) and create **one** Vercel project for `studentconnect-website`.
2. Configure `BACKEND_API_BASE_URL`, optional `BACKEND_API_TIMEOUT_MS`, `WEBSITE_BASE_DOMAIN`, and (when ready for `WEB-CRM-11`) build-time `CRM_PREVIEW_ALLOWED_ORIGINS` per Vercel environment.
3. Configure matching backend-only `VERCEL_API_TOKEN`, `VERCEL_TEAM_ID`, and `VERCEL_WEBSITE_PROJECT_ID` in `studentconnect-backend` (not in this repo).
4. Attach `*.studentconnect.com` to the shared Vercel project and apply the exact DNS / wildcard SSL instructions from Vercel **without** disrupting existing `crm`, `student`, `api`, or email DNS records.
5. Run the first approved deployment, then execute live smoke checks on: two test subdomains, one verified custom domain, secondary redirect, unknown host (`*.vercel.app` & random subdomain), `/design-system` (`404`), `/sitemap.xml`, `/robots.txt`, public asset proxy, safe test enquiry, and `/preview` (`unconfigured` until backend preview-session exchange lands).
6. Approve a trusted proxy/client-IP forwarding contract between Vercel and `studentconnect-backend` if per-visitor enquiry rate limiting is required behind Vercel egress IPs.
