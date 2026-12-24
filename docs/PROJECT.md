# Project

> **Status:** Populated during BOOT-01 — Project Understanding (2026-12-24). Pending human approval gate before Stage 2 (`Project / Code Setup`).

## What are we building?

**StudentConnect Website** is a single shared Next.js App Router application that renders public-facing, independently branded websites for all educational institutes, coaching classes, and training centers on the StudentConnect multi-tenant SaaS platform. It consumes published configuration, eligible content, controlled media, SEO metadata, and enquiry intake APIs from the existing StudentConnect backend (`studentconnect-backend`).

## What problem does it solve?

StudentConnect institutes manage their website branding, pages, courses, faculty, branches, achievements, testimonials, media, contact info, SEO, and domains inside the existing CRM, and the backend already stores and serves published snapshots and public APIs (`WEB-BE-01` through `WEB-BE-12`). Institutes need a production public website frontend that serves every tenant from one shared deployment—with strict tenant isolation, live safety/revocation enforcement, SEO, and admission enquiry capture—without building or deploying a separate application per institute or duplicating the CMS.

## Who is it for?

- **Prospective students and parents/guardians** — discover an institute, browse eligible courses, faculty, branches, achievements, and testimonials, view contact details, and submit admission enquiries.
- **Institutes (indirect users via CRM)** — configure and publish their website in `studentconnect-crm`; this public app renders the published result (and later serves as the shared renderer for authenticated CRM previews in `WEB-FE-08`).
- **Search engines** — crawl indexable published pages, canonical URLs, dynamic `/sitemap.xml`, `/robots.txt`, and structured data scoped to each website's effective primary hostname.

## Core user outcome

A visitor accessing `{slug}.studentconnect.com` or a verified custom domain (e.g., `www.alphaacademy.in`) receives the exact, currently eligible published website for that institute—with its configured branding, template, pages, sections, SEO metadata, and working admission enquiry flow—while unknown, unverified, unpublished, suspended, or ineligible hostnames fail closed with a generic 404 and never leak another institute's data.

## Core features

1. **Multi-tenant hostname resolution & availability** — resolve incoming hostnames via `GET /v1/public/websites/resolve?hostname=<normalized-host>`, enforce canonical redirects only to backend-returned `primary_hostname`, and fail closed on unknown/unavailable hosts.
2. **Global branding, theme, header, navigation & footer** — apply validated published branding (`display_name`, `logo_url`, `favicon_url`, `primary_color`, `secondary_color`, font preset, appearance option) to semantic design tokens and render configured header, navigation, and footer layouts.
3. **Code-managed template & dynamic homepage sections** — initially implement the backend-supported `modern` template with an extensible template registry and all 10 approved homepage section types rendered according to published visibility, ordering, content, and supported layout variants.
4. **Public pages, course catalog & course details** — serve `/`, `/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, and `/contact` based on published page enablement and eligible content projections.
5. **Controlled public media rendering** — render images exclusively through the backend controlled media endpoint (`/v1/public/websites/:slug/assets/:assetId`) respecting live revocation and consent withdrawal.
6. **Admission enquiry forms & direct contact actions** — submit enquiries via `POST /v1/public/websites/:slug/enquiries` into the existing CRM enquiry workflow with required contact consent, privacy acknowledgement, attribution, idempotency, and honeypot handling; provide direct phone, email, and WhatsApp links without creating automatic enquiries.
7. **SEO, metadata, sitemap, robots & structured data** — server-render global/page/course metadata, canonical URLs, Open Graph tags, favicon, Google verification token, dynamic `/sitemap.xml` (from backend JSON `/sitemap`), `/robots.txt`, and grounded structured data.
8. **Future CRM preview reuse (`WEB-FE-08`)** — reuse the production template renderer for authenticated, institute-scoped, non-indexable, non-cached draft preview once the cross-app preview auth contract is approved.

## Scope

### In scope

- One shared Next.js App Router application (`studentconnect-website`) deployed as a single shared Vercel project.
- Public routes: `/`, `/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, `/contact`, plus `/sitemap.xml` and `/robots.txt`.
- Initial production template using the actual backend identifier `modern`, extensible via code-managed React components.
- All 10 backend-supported homepage sections: `hero`, `institute_highlights`, `about`, `featured_courses`, `why_choose_us`, `faculty_showcase`, `achievements`, `testimonials`, `branches`, `admission_enquiry`.
- Consumption of the 8 existing public backend endpoints under `/v1/public/websites`.
- Responsive, accessible, lightweight, SEO-friendly public website layout (header, navigation, sections, footer).
- Conservative `no-store` caching until tenant isolation and invalidation are verified.

### Out of scope

- Building another CMS, website editor, or institute administration interface — owned by `studentconnect-crm`.
- Direct database or Supabase client access — owned by `studentconnect-backend`.
- Duplicating backend business logic, lead database, or enquiry management — enquiries enter existing `student_enquiries`.
- Separate application or Vercel deployment per institute.
- Dynamic plugin system, custom HTML/CSS/JS editor, or drag-and-drop website builder.
- Blog routes (`/blog/*`) or standalone branch detail routes (`/branches/*`) — not supported by the current backend public API surface or approved route list.
- Dashboard sidebar layout or mandatory Light/Dark/System theme switching (`next-themes`).
- Modifying `studentconnect-backend` or `studentconnect-crm` repositories during this project setup.

## Product constraints

- **Backend as single source of truth:** All website identity, hostname ownership/eligibility, effective primary hostname, canonical redirects, publication state, subscription eligibility, institute suspension, consent withdrawal, asset revocation, operational record eligibility, domain disconnection, and effective website availability are determined exclusively by `studentconnect-backend`.
- **No cross-tenant fallback:** Unknown, unverified, unpublished, or unavailable hostnames must return a generic 404 and never fall back to another institute's website.
- **No internal identifiers in public URLs:** Do not expose `instituteId`, `websiteId`, or operational record IDs in public URL paths; use public course slugs and `branch_ref` branch codes.
- **Draft isolation & immediate safety:** Ordinary CRM draft edits must never affect public pages before publication. Safety restrictions (unpublication, suspension, entitlement loss, consent withdrawal, asset revocation, domain disconnection) must take effect without ordinary republication.
- **No fabricated SEO/marketing claims:** Metadata and structured data must reflect only eligible published values from backend responses.
- **Ecosystem conventions:** Follow StudentConnect's existing `npm` package manager and compatible Next.js/React/TypeScript/Tailwind CSS v4/Zod conventions.
- **Note on `/privacy` and Student Portal URL:** `footer.privacy_link_enabled` / `privacy.sections` and `header.show_student_portal_link` exist in the backend response, but `/privacy` is not in the approved route list and no Student Portal URL is returned by the backend. Both are tracked as open decisions in `STATE.md`.

## Planned feature roadmap

After bootstrap stages (Project Understanding → Project / Code Setup → Design System):

1. **WEB-FE-01** — Public API Documentation Synchronization *(likely first feature)*
2. **WEB-FE-02** — Multi-Tenant Hostname Resolution & Availability
3. **WEB-FE-03** — Website Template, Branding, Header & Footer
4. **WEB-FE-04** — Homepage & Dynamic Section Rendering
5. **WEB-FE-05** — Public Pages, Course Catalog & Course Details
6. **WEB-FE-06** — Admission Enquiry Forms & Contact Actions
7. **WEB-FE-07** — SEO, Metadata, Sitemap & Structured Data
8. **WEB-FE-08** — CRM Preview Integration & Visual Parity
9. **WEB-FE-09** — Vercel Deployment & Custom Domain Integration
10. **WEB-FE-10** — Final End-to-End Integration & Security Verification

## Success criteria

- [ ] One shared Next.js deployment serves distinct published websites for `{slug}.studentconnect.com` and verified custom domains with zero cross-tenant leakage.
- [ ] Unknown, unverified, unpublished, suspended, and ineligible hostnames return a generic 404 without disclosing internal reasons or falling back to another institute.
- [ ] All 7 approved public routes plus `/sitemap.xml` and `/robots.txt` render solely from eligible published backend responses.
- [ ] The `modern` template renders configured branding, header, navigation, footer, and all 10 section types in published order and supported variants, with an extensible code-managed registry.
- [ ] Admission enquiries submit cleanly to `POST /v1/public/websites/:slug/enquiries` with required consent, privacy acknowledgement, attribution, and duplicate/spam protection, appearing inside CRM Enquiry Management.
- [ ] Revoked assets, withdrawn consent, unpublished websites, and disconnected domains stop serving immediately without requiring ordinary republication or stale cache expiry.
- [ ] Metadata, canonical URLs, Open Graph tags, Google verification, robots directives, `/sitemap.xml`, and structured data accurately reflect published data and effective primary hostname.
