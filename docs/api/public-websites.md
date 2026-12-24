# Public Website API

Source: `studentconnect-backend`, branch `feat/websites`, commit `963747d87a70a6f4c75c1dfa52ca5774cff3cd4b`.

All routes below are mounted under `/v1/public/websites`. They are unauthenticated and return only the currently published, public projection. The backend does not use an incoming `Host` or forwarded-host header to choose a tenant: the website app must resolve a hostname with the explicit `hostname` query parameter. Content responses set no-store headers; the resolver currently does not set explicit cache headers, so the website app must request it with `cache: 'no-store'` as well. Never cache these responses across requests or tenants.

## Endpoint index

| Method and route | Purpose |
| --- | --- |
| `GET /resolve?hostname={hostname}` | Resolve requested hostname and canonical primary hostname |
| `GET /:slug` | Global published website response |
| `GET /:slug/sitemap` | JSON sitemap inventory |
| `GET /:slug/pages/:page` | Enabled public page sections and resolved page SEO |
| `GET /:slug/courses` | Filtered and paginated public course catalog |
| `GET /:slug/courses/:courseSlug` | Public course detail |
| `GET /:slug/assets/:assetId` | Controlled image bytes |
| `POST /:slug/enquiries` | Public admission enquiry submission |

`slug` is the website's public slug. `page` is one of `home`, `about`, `courses`, `faculty`, `achievements`, or `contact`. Public page `course_details` is not a page endpoint; course details use the course slug route.

## Hostname resolution

### `GET /resolve?hostname={hostname}`

No authentication. `hostname` is required and normalized by the backend. It may be a default `{slug}.studentconnect.com` hostname or an active custom hostname with ownership, routing, and TLS readiness recorded. Only one hostname query parameter is expected. Unknown, invalid, unverified, disconnected, unavailable, unpublished, suspended, or ineligible websites receive the same generic 404.

Success:

```json
{
  "data": {
    "slug": "northside-academy",
    "requested_hostname": "www.northside.example",
    "primary_hostname": "northside.example",
    "redirect_required": true
  }
}
```

The resolver reports the canonical hostname; it does not issue an HTTP redirect. The website app must redirect to `https://{primary_hostname}` when `redirect_required` is true, preserving only a safe application path/query. Never accept a redirect destination from user input. Backend rate limit: 120 requests/minute/IP. Resolver currently has no explicit `Cache-Control` or `Pragma` header (unlike content routes); frontend fetch must remain no-store. Errors: `404 WEBSITE_NOT_FOUND`, or `429 RATE_LIMIT_EXCEEDED`.

## Published global website

### `GET /:slug`

Returns the public projection of the published snapshot, not the CRM draft object. It includes:

- `slug`, `content_revision`, and `template` (`modern`)
- `branding`: display name, controlled logo/favicon URLs, and their alt text
- `appearance`: primary/secondary colors, font, and appearance option
- `header`, effective visible `navigation`, and `footer`
- `contact`, `lead_generation`, and published `privacy`
- resolved global `seo`
- `effective_primary_hostname`

Example (shortened):

```json
{
  "data": {
    "slug": "northside-academy",
    "content_revision": 4,
    "template": "modern",
    "branding": {
      "display_name": "Northside Academy",
      "logo_url": "/v1/public/websites/northside-academy/assets/2f58c36e-3ca3-4fc2-8a10-b3288ec67131",
      "logo_alt_text": "Northside Academy",
      "favicon_url": null,
      "favicon_alt_text": null
    },
    "appearance": { "primary_color": "#1f4b99", "secondary_color": "#f0a23b", "font": "modern-sans", "option": "clean" },
    "header": { "layout": "standard", "show_branding": true, "show_enquiry_cta": true, "enquiry_cta_label": "Enquire now", "show_public_contact": false, "show_student_portal_link": false },
    "navigation": [{ "page": "home", "label": "Home", "visible": true }],
    "footer": { "layout": "standard", "institute_description": "Local learning for every student.", "show_quick_links": true, "show_contact": true, "show_social_links": false, "copyright_text": "© Northside Academy", "privacy_link_enabled": true },
    "contact": { "phone": null, "email": null, "address": null, "city": null, "state": null, "postal_code": null, "country_code": "US", "whatsapp_number": null, "whatsapp_message": "Hello, I would like to know more.", "social_links": [] },
    "lead_generation": { "enabled": true, "success_message": "Thank you for your enquiry. Our team will contact you shortly.", "floating_whatsapp_enabled": true, "mobile_call_enabled": true, "email_enabled": true },
    "privacy": { "policy_mode": "institute_managed", "sections": [] },
    "seo": { "title": "Northside Academy", "description": null, "social_image_url": null, "indexing_enabled": true, "robots": "index,follow", "google_verification": null },
    "effective_primary_hostname": "northside-academy.studentconnect.com"
  }
}
```

`appearance.font` is `modern-sans`, `classic-serif`, or `geometric-sans`; `appearance.option` is `clean`, `warm`, or `bold`. Header layout is `standard`, `centered`, or `compact`; footer layout is `standard`, `columns`, or `minimal`. Visible navigation is restricted to enabled public pages. The backend public projection is allow-listed: do not expect editor-only IDs, draft fields, or all CRM configuration fields. Error: generic `404 WEBSITE_NOT_FOUND`; rate limit 120/minute/IP.

### Supported configuration versus public projection

The backend configuration schema is version 2 and accepts only template `modern`. Its seven page configuration identifiers are `home`, `about`, `courses`, `course_details`, `faculty`, `achievements`, and `contact`; home is required and enabled. Navigation only accepts `home`, `about`, `courses`, `faculty`, `achievements`, and `contact`, with unique page entries. `contact` details include phone, email, address fields, country code, WhatsApp number/message, and up to eight HTTP(S) social links (`facebook`, `instagram`, `youtube`, `linkedin`). Privacy config has `policy_mode: institute_managed` and up to 20 heading/body sections. Lead generation config contains enabled state, success message, and floating WhatsApp/mobile call/email display flags.

The saved SEO config accepts `indexing_enabled`, `default_title`, `default_description`, `social_image_asset_id`, `google_verification`, and per-page overrides (`title`, `description`, `social_image_asset_id`) for home/about/courses/faculty/achievements/contact. The public API does not return this raw shape or asset IDs. It returns resolved SEO `title`, `description`, eligible `social_image_url`, `indexing_enabled`, `robots`, and `google_verification` globally; page/course responses add their resolved `canonical_url`. No CRM draft configuration endpoint is documented here.

## Public pages and sections

### `GET /:slug/pages/:page`

Returns `{ page, title, seo, sections }`. Disabled/unknown pages return `404 PUBLIC_PAGE_NOT_FOUND`. Sections are emitted in published order and only when enabled. Supported section identifiers are `hero`, `institute_highlights`, `about`, `featured_courses`, `why_choose_us`, `faculty_showcase`, `achievements`, `testimonials`, `branches`, and `admission_enquiry`. Layout is `standard`, `split`, `centered`, `cards`, or `minimal`.

The response is a rendered projection, not a copy of CRM section configuration. Depending on type, a section includes:

- `hero`: CTA label/action and controlled image URL/alt text; CTA action is `contact`, `courses`, or `enquiry`.
- `institute_highlights` / `why_choose_us`: `items`.
- `about`: introduction, vision, mission, teaching approach, facilities, and image URL/alt text.
- `featured_courses`, `faculty_showcase`, `achievements`, `branches`: projected public records selected by the published section.
- `testimonials`: presentation (`cards`, `quotes`, `carousel`) and eligible visible testimonials.
- `admission_enquiry`: CTA label and presentation (`button`, `compact`, `full`).

Page/type support is constrained: home accepts all ten types; about accepts `about`, `institute_highlights`, `why_choose_us`, `faculty_showcase`, `testimonials`, `branches`; courses and course_details accept `featured_courses` and `admission_enquiry`; faculty accepts `faculty_showcase`; achievements accepts `achievements` and `testimonials`; contact accepts `branches` and `admission_enquiry`. The same section type may appear at most once on a page. Each configured page can contain at most ten sections.

Example:

```json
{
  "data": {
    "page": "about",
    "title": "About",
    "seo": {
      "title": "About | Northside Academy",
      "description": "A published page description.",
      "canonical_url": "https://northside-academy.studentconnect.com/about",
      "social_image_url": null,
      "indexing_enabled": true,
      "robots": "index,follow"
    },
    "sections": [{ "type": "about", "layout": "standard", "heading": "About us", "description": null, "introduction": "A fictional academy.", "vision": null, "mission": null, "teaching_approach": null, "facilities": [], "image_url": null, "image_alt_text": null }]
  }
}
```

Contact details are part of the global `contact` projection. There is no `contact` section identifier. All public content responses are `Cache-Control: no-store, max-age=0` and `Pragma: no-cache`; rate limit 120/minute/IP.

## Course catalog and detail

### `GET /:slug/courses`

Query parameters (unknown query keys are rejected):

| Name | Rules | Default |
| --- | --- | --- |
| `limit` | Integer 1–50 | 20 |
| `offset` | Integer 0–100000 | 0 |
| `search` | Trimmed string, max 100 chars | omitted |
| `branch_code` | Trimmed string, 2–40 chars | omitted |

Courses must be eligible and the public `courses` page enabled. Search matches course name/description; branch filtering uses public branch codes. Example:

```json
{ "data": { "items": [{ "slug": "advanced-math", "name": "Advanced Mathematics", "short_description": "Small group instruction.", "duration": { "value": 12, "unit": "weeks" }, "description": "A sample course.", "eligibility": null, "highlights": [], "cover_image_url": null, "cover_image_alt_text": null, "price": { "mode": "hidden", "amount": null }, "available_branch_codes": ["BR-0001"], "enquiry_reference": { "course_slug": "advanced-math", "branch_codes": ["BR-0001"] }, "seo": { "title": "Advanced Mathematics | Northside Academy", "description": "Small group instruction.", "canonical_url": "https://northside-academy.studentconnect.com/courses/advanced-math", "social_image_url": null, "indexing_enabled": true, "robots": "index,follow" } }], "pagination": { "limit": 20, "offset": 0, "total": 1, "has_more": false } } }
```

`price.amount` is null when the configured display mode is hidden. The frontend should use `enquiry_reference` to prefill public enquiry context, while still allowing the backend to revalidate it.

### `GET /:slug/courses/:courseSlug`

Requires both the public `courses` and `course_details` pages to be enabled. Success is `{ "data": { "course": { ...same public course fields as above... } } }`. Unknown/ineligible slug returns `404 PUBLIC_COURSE_NOT_FOUND`; disabled pages return `404 PUBLIC_PAGE_NOT_FOUND`. Both routes are no-store and share the 120/minute/IP public-content rate limit. Invalid catalog query returns `400 VALIDATION_ERROR`.

## Public faculty, branches, achievements, testimonials

These records are returned within page section projections and, where applicable, selected sections. There are no standalone list endpoints in this API.

- Faculty: `display_name`, `designation`, `qualification`, `experience_years`, `specializations`, `biography`, controlled `photo_url`, and `photo_alt_text`.
- Branch: public `branch_ref` (branch code), `name`, address fields, public phone/email/WhatsApp, validated `opening_hours`, `maps_url`, and controlled cover image fields.
- Achievement: `category`, `title`, `achievement_source`, `description`, `year`, `marketing_description`.
- Testimonial: `author_name`, `author_type` (`student` or `parent`), `text`, `course_or_designation`, `rating`, `photo_url` (currently null in the projection).

Only records currently allowed by publication and operational safety checks are projected. Branch/courses and faculty consent/eligibility changes can suppress records without requiring ordinary republishing.

## Controlled public assets

### `GET /:slug/assets/:assetId`

No auth. `assetId` is a UUID. Success returns raw image bytes, not a JSON envelope. Only eligible published assets backed by private Supabase storage objects with matching tenant/website path are served. Allowed MIME types: JPEG, PNG, WebP; size 1 byte through 10 MiB. The backend rechecks published context and eligibility before responding.

Headers: `Cache-Control: no-store, max-age=0`, `Pragma: no-cache`, `X-Content-Type-Options: nosniff`, `Content-Disposition: inline`, and `X-Robots-Tag: noindex, nofollow`. Errors include generic `404 PUBLIC_ASSET_NOT_FOUND`, `404 WEBSITE_NOT_FOUND`, or `429 RATE_LIMIT_EXCEEDED`; rate limit 60/minute/IP. Do not bypass this endpoint with storage URLs or a shared image cache.

## SEO and sitemap

Resolved global SEO fields are `title`, nullable `description`, nullable controlled `social_image_url`, `indexing_enabled`, `robots` (`index,follow` or `noindex,follow`), and nullable `google_verification`. Page and course SEO includes resolved title/description, canonical URL, social image, indexing flag, and robots directive. Canonicals are fixed HTTPS paths on the current `effective_primary_hostname`; no custom canonical destination is accepted.

### `GET /:slug/sitemap`

Returns JSON data for the frontend to generate XML; this endpoint does not return XML:

```json
{ "data": { "hostname": "northside-academy.studentconnect.com", "indexing_enabled": true, "urls": [{ "loc": "https://northside-academy.studentconnect.com/" }, { "loc": "https://northside-academy.studentconnect.com/about" }, { "loc": "https://northside-academy.studentconnect.com/courses/advanced-math" }] } }
```

Enabled fixed pages are listed in stable order, followed by eligible courses when courses and course details are enabled. When indexing is disabled, `urls` is empty. There is no `lastmod`. The frontend owns `sitemap.xml`, `robots.txt`, metadata tag rendering, escaping, and safe JSON-LD generation. Backend route is no-store, rate limit 120/minute/IP, and unavailable website returns generic `404 WEBSITE_NOT_FOUND`.

## Public enquiry submission

### `POST /:slug/enquiries`

No auth. JSON body is strict; maximum serialized body size is 32 KiB. Required fields:

| Field | Rules |
| --- | --- |
| `student_name` | Trimmed non-empty string, max 200, no control chars |
| `phone` | Max 40; digits plus `+`, whitespace, parentheses, dot, hyphen; 7–15 digits |
| `consent.contact_allowed` | Must be `true` |
| `consent.privacy_acknowledged` | Must be `true` |

Optional: lowercase normalized valid `email` (max 320); `course_slug` (3–100 lowercase slug chars); `branch_ref` (2–40 alphanumeric/hyphen chars); `message` (max 4000, no control chars); `attribution`; `idempotency_key` (8–160 chars); `honeypot` (max 200 chars). Unknown fields at each strict object level are rejected.

Attribution accepts optional `hostname`, `landing_path`, `referrer`, and `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` (each UTM max 200 chars). Hostname must be this website's default host or active verified custom domain; landing path must be relative and contain no query/hash; referrer must be credential-free HTTP(S) and is stored without query/hash. A nonempty honeypot returns `400 SPAM_DETECTED`.

Example:

```json
{
  "student_name": "Avery Student",
  "phone": "+14155550123",
  "email": "avery@example.test",
  "course_slug": "advanced-math",
  "branch_ref": "BR-0001",
  "message": "Please share the next start date.",
  "consent": { "contact_allowed": true, "privacy_acknowledged": true },
  "attribution": { "hostname": "northside-academy.studentconnect.com", "landing_path": "/courses/advanced-math", "utm_source": "search" },
  "idempotency_key": "visitor-session-2026-04"
}
```

New submission (`201`) and replay (`200`) both return `{ "data": { "accepted": true, "message": "...published success message...", "replayed": false } }`; replay sets `replayed` true. No student, enquiry, institute, or assignment IDs are returned. Header `Idempotency-Key` is used only when the body omits `idempotency_key`; the body wins when both are supplied. A reused key with differing normalized name/email/phone returns `409 IDEMPOTENCY_KEY_REUSE`. Existing duplicate suppression and existing CRM enquiry lifecycle continue to apply; attribution is recorded where supported, and the backend rechecks course/branch eligibility and compatibility.

The published lead form must be enabled and published privacy sections must be present. Limits are 30 requests/minute/IP and 15 requests/minute/website/IP; rate limit errors are `429 RATE_LIMIT_EXCEEDED` with `Retry-After`. Responses are no-store.

Errors: `400 VALIDATION_ERROR`, `400 SPAM_DETECTED`, `400 INVALID_WEBSITE_HOSTNAME`, `400 INVALID_COURSE_SELECTION`, `400 INVALID_BRANCH_SELECTION`, `400 COURSE_BRANCH_INCOMPATIBLE`, `404 WEBSITE_NOT_FOUND`, `404 PUBLIC_ENQUIRY_UNAVAILABLE`, `409 IDEMPOTENCY_KEY_REUSE`, `413 PAYLOAD_TOO_LARGE`, `429 RATE_LIMIT_EXCEEDED`, and `503 PUBLIC_ENQUIRY_UNAVAILABLE` when privacy content cannot be used. Error envelope is `{ "error": { "code": "...", "message": "..." } }`.

## Availability, tenant isolation, and cache rules

Before serving content, backend checks published status and snapshot validity, current website/institute/business-operation availability, and current website entitlement through database safety functions. Custom host resolution additionally requires active custom-domain entitlement and ownership, routing, and TLS readiness. Unknown and unavailable states intentionally collapse to `WEBSITE_NOT_FOUND`.

Published snapshot data isolates ordinary draft edits until publication. Current safety projections can immediately suppress ineligible courses, faculty, branches, achievements, testimonials, or assets; consent withdrawal and revocation take effect without republishing. Asset URLs are tenant-scoped and revalidated. Backend remains authoritative for availability and tenant isolation; Next.js resolves the incoming hostname, redirects only to the returned primary hostname, renders the returned projection, and avoids cross-tenant/shared caching. Never infer a tenant from client-supplied institute IDs or fall back to another website.

## Contract discrepancies found

- The backend's older `docs/api/public-websites.md` example shows a `contact` section. The actual strict section schema and projector have no `contact` section type. Contact details are in global `contact`; the contact page can use supported sections such as `branches` and `admission_enquiry`.
- Older page examples omit resolved `seo`; WEB-BE-10 implementation returns it.
- Global branding projection includes `logo_alt_text` and `favicon_alt_text`; older examples omit them.
- Public `course_details` is configuration-only and not accepted as `:page`; details are exposed through `/:slug/courses/:courseSlug`.
- The hostname resolver does not currently set explicit cache headers, while other public content routes set `no-store`; the frontend must force no-store for resolution too.

No endpoint or field was added to fill these differences. API docs were checked against backend route, validation, projection, availability, and integration-test code at the source revision above.
