# Feature: WEB-FE-07 — SEO, Metadata, Sitemap & Structured Data

Status: Completed (uncommitted per user instruction)

Branch: `feature/web-fe-07-seo-metadata`

## 1. Goal

### User problem

Every published StudentConnect institute website needs independent, accurate, tenant-scoped technical SEO (`generateMetadata`, canonicals, Open Graph, Twitter cards, favicon, Google verification, `/sitemap.xml`, `/robots.txt`, and safe Schema.org JSON-LD) while keeping unpublished/unavailable/dev/error surfaces strictly non-indexable and preventing cross-tenant leakage.

### Outcome

Tenant-aware SEO metadata builders reusing existing request-scoped React `cache()` fetches (zero duplicate backend calls), dynamic `no-store` `/sitemap.xml` and `/robots.txt` Route Handlers backed by `GET /v1/public/websites/:slug/sitemap`, removal of Next.js starter `src/app/favicon.ico`, and XSS-safe JSON-LD structured data wired into all seven public routes.

## 2. Requirements

### Must Have

- Consume actual published `seo` fields from `GET /v1/public/websites/:slug`, `/pages/:page`, `/courses/:courseSlug`, and `/sitemap` with `cache: 'no-store'`.
- Dynamic `generateMetadata()` for `/`, `/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, and `/contact`.
- Absolute HTTPS canonical URLs using backend `effective_primary_hostname` only (never forwarded headers, query params, or hardcoded hosts).
- Open Graph & Twitter Card metadata using eligible absolute proxy asset URLs (no private storage URLs, no invented social handles).
- Tenant-specific favicon from published `branding.favicon_url` (with eligible `branding.logo_url` fallback); starter `src/app/favicon.ico` removed.
- Google Search Console verification metadata rendered only when valid (`/^[A-Za-z0-9_-]{1,200}$/`).
- Dynamic `/sitemap.xml` (`application/xml; charset=utf-8`, `no-store`) using XML escaping, strict hostname origin validation, empty `<urlset>` when `indexing_enabled === false`, and no fabricated `<lastmod>`/`<priority>`/`<changefreq>`.
- Dynamic `/robots.txt` (`text/plain; charset=utf-8`, `no-store`): indexable sites expose `Allow: /`, `Disallow: /api/`, `Disallow: /design-system`, and canonical `Sitemap:`; indexing-disabled sites keep `Allow: /` so crawlers can read `noindex` and omit `Sitemap:`; unknown/unavailable hosts emit `Disallow: /` without any sitemap URL.
- Safe Schema.org JSON-LD (`EducationalOrganization`, `WebSite`, `WebPage`, `AboutPage`, `ContactPage`, `CollectionPage`, `Course`, `BreadcrumbList`) serialized with `<`, `>`, `&`, `\u2028`, `\u2029` escaping to prevent script-breakout XSS. No fabricated reviews, ratings, accreditations, prices, or stats.
- Root layout defaults remain `noindex, nofollow` so 404/error/unavailable/dev routes stay non-indexable.

### Out of Scope

- CRM SEO editing UI, backend API changes, Google Search Console automation, blog/articles, analytics dashboards, CRM preview (`WEB-FE-08`), Vercel deployment (`WEB-FE-09`).

## 3. Acceptance Criteria

- **AC-01:** All 7 public routes emit dynamic tenant-specific `<title>`, `<meta name="description">`, canonical URL, Open Graph, Twitter Card, favicon, robots directive, and valid Google verification token (when configured).
- **AC-02:** Canonical URLs always use HTTPS `effective_primary_hostname` and exclude tracking query params; never leak across tenants.
- **AC-03:** `/sitemap.xml` returns valid tenant-scoped XML, excludes non-matching origins, emits no fabricated `<lastmod>`/`<priority>`/`<changefreq>`, returns empty `<urlset>` when `indexing_enabled === false`, and returns `404` for unknown/unavailable hosts.
- **AC-04:** `/robots.txt` exposes tenant sitemap only for eligible indexable sites, allows crawling without sitemap for `noindex` sites (so crawlers see `noindex`), and returns `Disallow: /` without sitemap for unknown/unavailable hosts.
- **AC-05:** Starter `src/app/favicon.ico` is removed so tenant icons are never overridden.
- **AC-06:** JSON-LD renders valid accurate schemas (`EducationalOrganization`, `WebSite`, `WebPage`/`AboutPage`/`ContactPage`/`CollectionPage`, `Course`, `BreadcrumbList`), suppresses hidden course prices, and escapes `</script>` breakout sequences.
- **AC-07:** Draft/revoked assets and unavailable/404/error/dev routes stay non-indexable; published SEO updates reflect immediately (`cache: 'no-store'`).
- **AC-08:** `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` pass.

## 4. Completion

### Final Status

Completed on branch `feature/web-fe-07-seo-metadata` (uncommitted and unpushed per user instruction).

### Verification Evidence

| ID | Expected | Evidence | Result |
| --- | --- | --- | --- |
| AC-01 | All 7 routes emit tenant-specific `<title>`, description, canonical, OG, Twitter, favicon, robots, and Google verification | Live `next start` verified rendered `<head>` tags across `northside.example` and `riverdale-institute.studentconnect.com` | PASS |
| AC-02 | Canonical URLs use HTTPS `effective_primary_hostname` without tracking params | Live `next start`: `/?utm_source=ads` → `https://northside.example/`; `/courses/advanced-math?ref=email` → `https://northside.example/courses/advanced-math` | PASS |
| AC-03 | `/sitemap.xml` tenant-scoped XML, filters non-matching origins, no fabricated tags, empty when `noindex`, `404` unknown | Unit (`seo.test.ts`) + live `next start`: `riverdale-institute.studentconnect.com/leaked` stripped, empty `<urlset>` for Riverdale, `404` for unknown host | PASS |
| AC-04 | `/robots.txt` policies for indexable, noindex, and unknown hosts | Live `next start`: indexable includes `Sitemap:`, noindex keeps `Allow: /` without `Sitemap:`, unknown returns `Disallow: /` | PASS |
| AC-05 | Starter `src/app/favicon.ico` removed | File deleted; live `next start` returned `404` for `/favicon.ico` | PASS |
| AC-06 | Valid JSON-LD schemas with XSS breakout escaping and no hidden prices | Unit (`seo.test.ts`) + live `next start`: `EducationalOrganization`, `WebSite`, `WebPage`, `Course` (`Offer` when priced, omitted when hidden), `BreadcrumbList`, `</script>` escaped | PASS |
| AC-07 | Non-indexable defaults and live `localhost:4000` checks | Live `localhost:4000`: `/sitemap.xml` → `404`, `/robots.txt` → `Disallow: /` | PASS |
| AC-08 | Technical checks pass | `npm test` (72/72), `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm run build` | PASS |

### Live vs Mocked Distinction

- **Live backend (`http://localhost:4000`):** Verified unknown hostname yields `/sitemap.xml` HTTP `404` and `/robots.txt` `Disallow: /`.
- **Stubbed backend (local `node:http` matching `docs/api/public-websites.md`):** Verified dual-institute `<head>` isolation, canonical stripping of tracking params, OG/Twitter/favicon/verification tags, JSON-LD parsing & XSS escaping, `/sitemap.xml` filtering & empty-noindex behavior, `/robots.txt` policies, and starter favicon removal.
- **Post-deployment verification pending:** Live Google Search Console crawling/verification and rich-result inspection cannot be run until deployment (`WEB-FE-09`).
