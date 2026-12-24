# WEB-FE-01 — Public API Documentation Synchronization

**Status:** Complete  
**Branch:** `feature/web-fe-01-api-documentation-sync`  
**Source:** `studentconnect-backend` `feat/websites` at `963747d87a70a6f4c75c1dfa52ca5774cff3cd4b`

## Outcome

Documented the implemented public website API and authenticated draft preview contracts for future website renderer work. Documentation-only; no application code, API client, backend, CRM, or database changes.

## Coverage

- Eight existing public endpoints: hostname resolution, global published projection, sitemap JSON, page projection, course catalog, course detail, image bytes, and enquiry submission.
- Effective availability, canonical host behavior, tenant isolation, current safety projection, cache headers, rate limits, validation, errors, and enquiry lifecycle.
- Public configuration identifiers and projection fields, including template, pages, sections, layouts, fonts, navigation, CTA actions, content, and SEO.
- Separate institute-authenticated draft preview contract.

## Discrepancies recorded

- Older backend API docs show an unsupported `contact` section. The public projector has no such type; contact values are in the global projection.
- Older page examples omit the resolved `seo` projection and global branding alt-text fields.
- `course_details` exists in configuration but is not a public page identifier; detail data uses the course slug route.

## Verification

- Compared routes, schemas, public projection, preview middleware, availability and rate-limit behavior against backend implementation at the source commit.
- Confirmed source integration coverage in `web-be-07-domain-resolution`, `web-be-08-public-content`, and `web-be-09-public-enquiry` tests.
- Documentation checks: `git diff --check`; route inventory and examples reviewed against source. No API calls with side effects were made.

## WEB-FE-02 handoff

Use the resolver's returned `primary_hostname` as the only canonical redirect destination. Fetch public data with no shared cache, keep preview separate and private, and rely on backend availability and projections rather than reimplementing tenant eligibility.
