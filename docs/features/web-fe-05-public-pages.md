# Feature: WEB-FE-05 — Public Pages, Course Catalog & Course Details

Status: Completed (uncommitted per user instruction)

Branch: `feature/web-fe-05-public-pages`

## 1. Goal

### User problem

After `WEB-FE-02`–`WEB-FE-04`, only `/` is implemented; all remaining navigation links (`/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, `/contact`) return `404`. Visitors need the full published institute website experience with dynamic course browsing and detail pages.

### Outcome

All six remaining approved public routes implemented as thin dynamic Server Components reusing `resolvePublicWebsiteShell()`, `lookupPublicPage()`, `WebsiteTemplateShell`, `SectionRenderer`, and a shared `CourseCard` extracted from `featured-courses-section.tsx`, backed by `GET /v1/public/websites/:slug/courses` and `GET /v1/public/websites/:slug/courses/:courseSlug`.

## 2. Routes & Data Flow

| Route | Backend API | Guard / Behavior |
| --- | --- | --- |
| `/about` | `GET /v1/public/websites/:slug/pages/about` | `404` when disabled |
| `/courses` | `GET /v1/public/websites/:slug/pages/courses` + `GET /v1/public/websites/:slug/courses?limit=12&offset=...` | `404` when disabled; paginated full eligible catalog |
| `/courses/[slug]` | `GET /v1/public/websites/:slug/courses/:courseSlug` (+ optional `pages/contact` for friendly branch names) | `404` when `courses` or `course_details` disabled, invalid slug, or ineligible/foreign course |
| `/faculty` | `GET /v1/public/websites/:slug/pages/faculty` | `404` when disabled |
| `/achievements` | `GET /v1/public/websites/:slug/pages/achievements` | `404` when disabled; no student achievement photos |
| `/contact` | `GET /v1/public/websites/:slug/pages/contact` + global `config.contact` | `404` when disabled; safe contact links, branches, enquiry CTA slot (no fake form; `WEB-FE-06`) |

All routes enforce `WEB-FE-02` trusted `Host` resolution, `308` canonical redirects preserving path & query parameters, `cache: 'no-store'`, and React `cache()` single-render deduplication.

## 3. Requirements

### Must Have

- Implement `/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, and `/contact` without tenant identifiers in URL paths.
- Disabled pages return HTTP `404` even on direct URL access.
- Extract shared `<CourseCard />` reused by homepage `FeaturedCoursesSection` and `/courses` catalog.
- Course catalog fetches full eligible published catalog with safe pagination (`limit=12`, validated `offset`), handling empty catalogs gracefully.
- Course detail supports all three marketing price modes (`hidden`, `starting_from`, `fixed`), duration, eligibility, highlights, cover image, available branches, breadcrumbs (`Home / Courses / Name`), and contextual enquiry CTA (`/contact?course=...` when `lead_generation.enabled`).
- Course slug validated against backend `courseSlugSchema` and strictly scoped to the resolved website; identical slugs across two institutes remain isolated.
- Reuse existing `SectionRenderer` and `modern` template components without redesigning homepage, header, or footer.
- Contact page shows published global contact details + sections (branches + admission enquiry CTA slot; no maps SDK, no fake enquiry form).
- Keep presentational views pure for future `WEB-FE-08` CRM preview reuse.

### Out of Scope

- Admission enquiry form submission & API integration (`WEB-FE-06`).
- Online purchases, admission, or batch enrollment.
- Individual faculty or achievement detail routes.
- Full SEO metadata, sitemap, robots, and JSON-LD (`WEB-FE-07`).
- Search/filter UI on `/courses` (kept minimal with pagination per prompt scope).
- CRM preview integration (`WEB-FE-08`), Vercel deployment (`WEB-FE-09`), backend/CRM changes.

## 4. Acceptance Criteria

- **AC-01:** All six public routes render cleanly on available primary hostnames with configured branding, header, navigation (`aria-current="page"`), and footer.
- **AC-02:** Disabled pages return HTTP `404` on direct access.
- **AC-03:** `/courses` renders eligible published courses (not just featured) with pagination and graceful empty state.
- **AC-04:** `/courses/[slug]` renders duration, eligibility, highlights, cover image, all 3 price modes (`hidden` suppressed, `starting_from`, `fixed`), branches, breadcrumb, and contextual enquiry CTA.
- **AC-05:** Unknown, invalid, or ineligible course slugs return HTTP `404`; identical slugs across two institutes never leak data.
- **AC-06:** `/faculty` and `/achievements` respect public eligibility and exclude private fields and student achievement photos.
- **AC-07:** `/contact` displays published contact details, branches, safe links (`tel:`, `mailto:`, `wa.me`, validated `maps_url`), and enquiry CTA slot without a fake `<form>`.
- **AC-08:** Canonical `308` redirects, availability `404`s, `cache: 'no-store'`, immediate republish updates, and prod `/design-system` `404` remain intact.
- **AC-09:** `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` pass.

## 5. Backend Contract Notes & Deferred Items

- Course detail endpoint returns `available_branch_codes` (public branch refs), not branch names; `/courses/[slug]` opportunistically resolves matching branch names from `pages/contact` when enabled without failing if `contact` is disabled, and avoids exposing raw branch codes in the UI when names cannot be resolved.
- Admission enquiry form submission arrives in `WEB-FE-06`; no fake `<form>` is rendered on `/contact`.
- No commit/push: changes stay uncommitted on `feature/web-fe-05-public-pages` per user instruction.

## 6. Completion

### Final Status

Completed on branch `feature/web-fe-05-public-pages` (uncommitted and unpushed per user instruction).

### Verification Evidence

| ID | Expected | Evidence | Result |
| --- | --- | --- | --- |
| AC-01 | All six routes render cleanly with template branding, nav, and footer | Live `next start` verified HTTP `200` on `/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, `/contact` | PASS |
| AC-02 | Disabled pages return HTTP `404` on direct access | Live `next start`: Riverdale `/about` returned `404` | PASS |
| AC-03 | `/courses` renders eligible courses with pagination and empty state | Live `next start`: `Showing 1–12 of 14 courses` (`?offset=12` → `Showing 13–14 of 14 courses`); Riverdale empty catalog rendered `No courses available yet` | PASS |
| AC-04 | `/courses/[slug]` renders price modes, duration, eligibility, highlights, branches, breadcrumb, enquiry CTA | Live `next start`: `From $300`, `$850`, and hidden `7777` suppressed; `Downtown Campus, Portland` resolved; `/contact?course=shared-course` link rendered | PASS |
| AC-05 | Unknown/reserved slugs return `404`; identical slugs isolated across institutes | Unit (`course.test.ts`) + live `next start`: `/courses/does-not-exist` & `/courses/about` → `404`; concurrent `shared-course` on Northside vs Riverdale strictly isolated | PASS |
| AC-06 | `/faculty` and `/achievements` exclude private fields & student photos | Reuses `SectionRenderer` (`FacultyShowcaseSection`, `AchievementsSection`); verified on live `next start` | PASS |
| AC-07 | `/contact` shows published contact details, branches, safe links, no fake form | Live `next start`: `tel:`, `maps_url`, opening hours rendered; no `<form>` and no `BR-0001` in HTML | PASS |
| AC-08 | Canonical `308` redirects, `no-store`, and live `localhost:4000` `404` intact | Live `next start`: `www.northside.example/courses?offset=12&utm_source=email` → `308 https://northside-academy.studentconnect.com/courses?offset=12&utm_source=email`; live `localhost:4000` `/courses` → `404` | PASS |
| AC-09 | Technical checks pass | `npm test` (57/57), `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm run build` | PASS |

### Live vs Mocked Distinction

- **Live backend (`http://localhost:4000`):** Verified unknown hostname on `/courses` returns neutral HTTP `404`.
- **Stubbed backend (local `node:http` matching `public-website.service.ts`):** Verified all 6 routes, pagination, empty catalog, all 3 price modes, identical course slug isolation, friendly branch name matching, disabled pages, invalid/reserved course slugs, no fake enquiry form, and `308` subpage redirects.
- **Not run in this session:** Interactive browser visual/keyboard inspection across mobile, tablet, and desktop viewports.
