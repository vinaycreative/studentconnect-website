# Feature: WEB-FE-04 — Homepage & Dynamic Section Rendering

Status: Completed (uncommitted per user instruction)

Branch: `feature/web-fe-04-homepage-sections`

## 1. Goal

### User problem

With hostname resolution (`WEB-FE-02`) and the `modern` template shell (`WEB-FE-03`) in place, visitors landing on `/` need the institute's actual published homepage rendered dynamically from backend content — honoring enabled sections, published order, layout variants, eligibility filtering, and safe media delivery.

### Outcome

A pure, typed, reusable dynamic section renderer (`src/templates/modern/sections/`) driven by `GET /v1/public/websites/:slug/pages/home` supporting all 10 backend section types, all 5 layout variants, carousel/cards/quotes testimonials, button/compact/full admission enquiry presentation (ready for `WEB-FE-06`), graceful handling of empty/missing/revoked/unsupported content, and clean integration into `src/app/page.tsx`.

## 2. User Flow

```text
Incoming HTTP request (/)
    ↓
resolvePublicWebsiteShell() (WEB-FE-02 host resolve + 308 redirect + WEB-FE-03 global config)
    ↓
fetchPublicPage(slug, "home") (GET /v1/public/websites/:slug/pages/home, cache: 'no-store')
    ├── 404 PUBLIC_PAGE_NOT_FOUND / WEBSITE_NOT_FOUND → Neutral 404
    ├── 429 / 5xx / timeout / invalid payload ────────→ Neutral Temporary service error (error.tsx)
    ↓
WebsiteTemplateShell (modern branding, fonts, header, footer)
    ↓
SectionRenderer (ordered enabled sections only; pure components for WEB-FE-05 & WEB-FE-08 reuse)
    ├── Supported section types (10) → Matching section component with layout variant & empty-state guard
    └── Unsupported section type ────→ Skipped safely without crashing homepage
```

## 3. Requirements

### Must Have

- Fetch `GET /v1/public/websites/:slug/pages/home` server-side with `cache: 'no-store'` and single-render React `cache()` deduplication.
- Reuse `resolvePublicWebsiteShell()`, `WebsiteTemplateShell`, `PublicAssetImage`, `resolvePublicAssetProxySrc()`, `buildTelHref()`, `buildMailtoHref()`, `buildWhatsAppHref()`, `validateExternalHttpUrl()`, and existing design-system primitives.
- Support all 10 backend section types in published order: `hero`, `institute_highlights`, `about`, `featured_courses`, `why_choose_us`, `faculty_showcase`, `achievements`, `testimonials`, `branches`, `admission_enquiry`.
- Support all 5 backend layout variants (`standard`, `split`, `centered`, `cards`, `minimal`) plus section-specific presentations (`testimonials`: `cards | quotes | carousel`; `admission_enquiry`: `button | compact | full`).
- Skip empty sections cleanly (never render empty wrappers or orphan headings).
- Skip unsupported section types safely without crashing the homepage.
- Keep section components pure (no tenant fetching or `next/headers`) for `WEB-FE-05` and future `WEB-FE-08` reuse.
- Never render arbitrary HTML, fake marketing copy, fake statistics, internal IDs, private fees, student achievement photos, or fake working enquiry forms.
- Ensure semantic heading hierarchy (`<h1>` for hero or accessible `sr-only` fallback; `<h2>`/`<h3>` for subsequent sections).

### Out of Scope

- Subpage implementations (`/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, `/contact`) (`WEB-FE-05`).
- Admission enquiry submission & validation (`WEB-FE-06`).
- Full SEO metadata, canonicals, OG, sitemap, robots, JSON-LD (`WEB-FE-07`).
- CRM draft preview integration (`WEB-FE-08`).
- Additional templates, Vercel deployment, backend/CRM changes.

## 4. Acceptance Criteria

- **AC-01:** All 10 approved section types render accurately using actual public API response fields.
- **AC-02:** All supported layout variants (`standard`, `split`, `centered`, `cards`, `minimal`) and section presentations (`cards`/`quotes`/`carousel`, `button`/`compact`/`full`) render cleanly.
- **AC-03:** Published section ordering is preserved exactly.
- **AC-04:** Empty collections and disabled/missing optional fields do not render empty wrappers or broken layouts.
- **AC-05:** Unsupported section types are safely ignored without crashing the homepage.
- **AC-06:** Featured courses display eligible public duration, approved marketing price (hidden when `mode === 'hidden'` or `amount === null`), and safe links without exposing internal fees.
- **AC-07:** Faculty, achievements (no student photos), testimonials (no fake ratings), and branches (validated `maps_url`, formatted opening hours, safe contact links) render strictly from public API projections.
- **AC-08:** Admission enquiry section renders CTA + direct contact links without a fake form or simulated submission success.
- **AC-09:** Missing/revoked/cross-tenant images are handled safely via same-origin `no-store` proxy and `<PublicAssetImage />` fallback.
- **AC-10:** Two institutes render isolated branding and homepage configurations; draft changes stay hidden until published; republishing updates immediately (`cache: 'no-store'`).
- **AC-11:** Canonical redirects, unavailable `404` states, and `/design-system` prod `404` guard remain intact.
- **AC-12:** `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` pass.

## 5. Backend Contract Notes & Deferred Items

- **Hero CTA:** Backend exposes a single `cta_label` + `cta_action` (`'contact' | 'courses' | 'enquiry'`), not a secondary CTA field.
- **Student achievement photos:** Backend explicitly sets no photo field on achievements and `photo_url: null` on testimonials; no student photos are rendered.
- **Why Choose Us:** Backend emits `items: Array<{ title, description }>` with no per-item icon or image fields.
- **Admission Enquiry section:** Backend emits `{ cta_label, presentation: 'button' | 'compact' | 'full' }`; no section image field exists. Actual enquiry form arrives in `WEB-FE-06`.
- **Deferred links:** Course detail links (`/courses/[slug]`), About CTA (`/about`), and Contact/Enquiry CTAs (`/contact`) point to approved routes pending `WEB-FE-05`/`WEB-FE-06`.
- **No commit/push:** Changes remain uncommitted on `feature/web-fe-04-homepage-sections` per user instruction.

## 6. Files

- `src/features/website/page.types.ts`, `page.schema.ts`, `api.ts`, `resolve.ts`, `index.ts`
- `src/features/website/page.test.ts`
- `src/templates/modern/sections/` (`section-renderer.tsx`, `hero-section.tsx`, `institute-highlights-section.tsx`, `about-section.tsx`, `why-choose-us-section.tsx`, `featured-courses-section.tsx`, `faculty-showcase-section.tsx`, `achievements-section.tsx`, `testimonials-section.tsx`, `testimonials-carousel.tsx`, `branches-section.tsx`, `admission-enquiry-section.tsx`, `format-helpers.ts`, `index.ts`)
- `src/app/page.tsx`

## 7. Completion

### Final Status

Completed on branch `feature/web-fe-04-homepage-sections` (uncommitted and unpushed per user instruction).

### Verification Evidence

| ID | Expected | Evidence | Result |
| --- | --- | --- | --- |
| AC-01 | All 10 section types render from public API fields | Live `next start` against stub backend (`northside-academy`) rendered all 10 `data-section-type` blocks | PASS |
| AC-02 | Layout variants & presentations (`cards`/`quotes`/`carousel`, `button`/`compact`/`full`) render | Live `next start` verified `split`, `cards`, `centered`, `minimal`, `carousel`, `quotes`, `button`, `compact`, `full` | PASS |
| AC-03 | Published section order preserved | Verified exact `indexOf` order across all 10 sections | PASS |
| AC-04 | Empty sections omitted & `sr-only` `<h1>` fallback when no hero | Live `next start` (`riverdale-institute`): empty `achievements` omitted, `<h1 class="sr-only">Riverdale Institute</h1>` rendered | PASS |
| AC-05 | Unsupported section types safely ignored | Unit (`page.test.ts`) + live `next start`: `future_gallery_v3` skipped without crashing homepage | PASS |
| AC-06 | Featured courses hide hidden prices & internal branch codes | Live `next start`: `9999` hidden price suppressed, `From $450` shown, `BR-INTERNAL-1` absent from visible HTML | PASS |
| AC-07 | Faculty, achievements (no student photos), testimonials (no fake ratings), branches (safe links/hours) | Live `next start`: `javascript:alert(1)` `maps_url` stripped, `Rated` omitted when `rating: null`, opening hours rendered (`09:00 – 18:00`, `Closed`) | PASS |
| AC-08 | Admission enquiry has no fake form or simulated submission | Live `next start`: verified no `<form>` element rendered; direct contact links & CTA rendered | PASS |
| AC-09 | Missing/revoked/cross-tenant assets handled safely | Reuses `resolvePublicAssetProxySrc()` + `<PublicAssetImage />` (`/api/website-assets/[assetId]` verified for hero & faculty) | PASS |
| AC-10 | Dual-institute isolation & immediate republish updates | Concurrent `northside-academy` vs `riverdale-institute` verified; updated hero heading reflected immediately (`cache: 'no-store'`) | PASS |
| AC-11 | Redirects, 404s, and prod `/design-system` guard intact | Live `next start`: `308` redirect preserved query, unknown host `404`, `/design-system` `404`, live `localhost:4000` `404` | PASS |
| AC-12 | Technical checks pass | `npm test` (52/52), `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm run build` | PASS |

### Live vs Mocked Distinction

- **Live backend (`http://localhost:4000`):** Verified unknown hostname returns neutral HTTP `404` "Website not found".
- **Stubbed backend (local `node:http` matching `public-website.service.ts`):** Verified all 10 sections, variants/presentations, ordering, unsupported section skipping, empty-section omission, hidden price/internal code/bad URL filtering, no fake enquiry form, dual-institute isolation, immediate republish updates, and `308`/`404` invariants.
- **Not run in this session:** Interactive browser visual/keyboard inspection across mobile, tablet, and desktop viewports (including carousel click/arrow check).
