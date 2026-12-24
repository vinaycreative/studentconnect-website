# Feature: WEB-FE-06 — Admission Enquiry Forms & Contact Actions

Status: Completed (uncommitted per user instruction)

Branch: `feature/web-fe-06-admission-enquiry`

## 1. Goal

### User problem

Prospective students and parents browsing an institute website need a real, accessible, spam-protected admission enquiry form and configured direct contact actions (phone, email, WhatsApp, floating/mobile quick bar) connected cleanly to the existing StudentConnect CRM enquiry lifecycle (`POST /v1/public/websites/:slug/enquiries`).

### Outcome

A same-origin, tenant-scoped `POST /api/enquiries` Route Handler forwarding validated enquiries to `studentconnect-backend`, a single reusable `<AdmissionEnquiryForm />` component with explicit admission-follow-up consent, privacy acknowledgement, course/branch compatibility clearing, idempotency, honeypot, and non-PII session attribution, plus configured floating/mobile contact actions.

## 2. Architecture & Data Flow

```text
AdmissionEnquiryForm (Client Component, native React state + Zod)
    ↓ POST /api/enquiries (same-origin, no CORS required on custom domains)
src/app/api/enquiries/route.ts
    ├── Size guard (≤ 32 KiB) + strict Zod schema validation
    ├── Trusted Host → resolveWebsiteByHostname() (cache: 'no-store')
    ├── Overwrites attribution.hostname with resolved requestedHostname
    ├── Does NOT forward untrusted X-Forwarded-For / X-Forwarded-Host headers
    ↓ POST /v1/public/websites/:slug/enquiries (cache: 'no-store', Idempotency-Key)
studentconnect-backend → existing student_enquiries CRM lifecycle
```

## 3. Requirements

### Must Have

- Same-origin `POST /api/enquiries` deriving tenant strictly from trusted `Host` header (no visitor-supplied institute override).
- Reusable `<AdmissionEnquiryForm />` supporting `student_name` (required), `phone` (required, 7–15 digits), `email` (optional), `course_slug` (optional), `branch_ref` (optional, filtered by course compatibility and auto-cleared when incompatible), `message` (optional), `consent.contact_allowed` (required, unchecked by default), `consent.privacy_acknowledged` (required, unchecked by default), hidden `honeypot`, and memory-only `idempotency_key`.
- No new form library dependency (native React state + shared Zod validation per `docs/ARCHITECTURE.md`).
- Privacy-conscious non-PII attribution (`landing_path`, external `referrer`, 5 UTM params) persisted only in `sessionStorage` with `try/catch`; form PII is never persisted in browser storage.
- Full submission states: initial, client validation error, submitting, confirmed success (displaying published success message), backend validation failure, `429` rate limited, unavailable (`404`/`503`), idempotency conflict (`409`), and network error — preserving entered values on recoverable failures.
- Active form suppressed whenever `!lead_generation.enabled || privacy.sections.length === 0`.
- Contextual entry points: `/contact`, homepage/subpage `AdmissionEnquirySection` (`presentation === "full"`), header/hero/course cards/course details/branch CTAs (`?course=`, `?branch=`).
- Configured WhatsApp (`https://wa.me/...`), phone (`tel:`), and email (`mailto:`) actions including floating WhatsApp button (`sm+`) and safe-area mobile quick-action bar (`< sm`). Never includes form PII in WhatsApp links or creates enquiries on click.
- No internal IDs, raw backend errors, stack traces, or CRM-existence hints exposed.

### Out of Scope

- CRM/backend modifications, new DB tables/APIs, direct admission/enrollment, payments, WhatsApp Business API, CAPTCHA, analytics SDKs, full SEO (`WEB-FE-07`), CRM preview (`WEB-FE-08`), Vercel deploy (`WEB-FE-09`).

## 4. Proxy Rate-Limit IP Note

Because `studentconnect-backend` applies static `CORS_ORIGINS` (empty by default), submitting via same-origin `POST /api/enquiries` enables every customer custom domain without per-domain CORS allow-lists and avoids exposing the backend origin. As a documented trade-off, untrusted `X-Forwarded-For` headers are **not** blindly forwarded; backend `req.ip` therefore sees the Next.js server IP until trusted proxy configuration is finalized during deployment (`WEB-FE-09`).

## 5. Acceptance Criteria

- **AC-01:** General, contact-page, course-specific, and branch-specific enquiries submit through `POST /api/enquiries` with trusted tenant resolution and return accepted success messages.
- **AC-02:** Course changes automatically clear incompatible branch selections; invalid/foreign options are rejected.
- **AC-03:** Required field validation, phone format (7–15 digits), and unchecked-by-default consent/privacy acknowledgements are enforced client- and server-side.
- **AC-04:** Honeypot, idempotency key reuse/rotation, `429` rate limit (with `Retry-After` when numeric), `404`/`503` unavailable, `413` oversized payload, and network failure states work cleanly while preserving user input.
- **AC-05:** Non-PII attribution (`landing_path`, external `referrer`, UTMs) is captured cleanly and submitted with server-overwritten `hostname`.
- **AC-06:** Disabled enquiry config or empty privacy policy suppresses the active form and misleading CTAs.
- **AC-07:** Floating WhatsApp and mobile safe-area contact actions respect published flags/numbers and never include PII or create enquiries.
- **AC-08:** Cross-tenant submission manipulation is impossible; `no-store` headers enforced; zero secrets leaked to client bundle.
- **AC-09:** `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` pass.

## 6. Completion

### Final Status

Completed on branch `feature/web-fe-06-admission-enquiry` (uncommitted and unpushed per user instruction).

### Verification Evidence

| ID | Expected | Evidence | Result |
| --- | --- | --- | --- |
| AC-01 | General, contact, course, and branch enquiries submit through `POST /api/enquiries` with trusted tenant resolution | Live `next start` verified homepage full inline `<form>`, `/contact` form, and `POST /api/enquiries` returning `201` with published success message and `no-store` | PASS |
| AC-02 | Course changes clear incompatible branches; invalid/foreign preselection dropped | Unit (`enquiries.test.ts`) + live `next start`: `/contact?course=advanced-math&branch=BR-0001` preselected both options cleanly | PASS |
| AC-03 | Required fields, phone format (7–15 digits), and unchecked-by-default consent enforced | Unit (`enquiries.test.ts`) verified field-level error extraction & strict Zod enforcement | PASS |
| AC-04 | Honeypot, idempotency, `429`, `409`, `400`, `404`, `413`, and network states handled safely | Live `next start`: honeypot (`400`), rate limit (`429`), idempotency conflict (`409`), invalid course (`400`), disabled tenant (`404`), oversized body (`413`), and `Idempotency-Key` header forwarding verified | PASS |
| AC-05 | Non-PII attribution captured and server overwrites `hostname` | Unit (`enquiries.test.ts`) + live `next start`: spoofed `attribution.hostname` replaced with resolved `northside-academy.studentconnect.com`; query/hash stripped from `landing_path` and `referrer` | PASS |
| AC-06 | Disabled enquiry config or empty privacy suppresses active form | Live `next start`: `riverdale-institute` (`/contact`) omitted `<form>` and `POST /api/enquiries` returned `404` | PASS |
| AC-07 | Floating WhatsApp and mobile safe-area bar respect flags and contain no PII | Live `next start`: verified `Quick contact actions` mobile bar and `https://wa.me/14155550123?text=Hi+Northside` without any form PII | PASS |
| AC-08 | Cross-tenant override impossible; untrusted proxy headers dropped | Live `next start`: spoofed `X-Forwarded-Host`, `X-Forwarded-For`, and body `slug: "riverdale-institute"` rejected/ignored; `x-forwarded-for` confirmed omitted on upstream request | PASS |
| AC-09 | Technical checks pass | `npm test` (63/63), `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm run build` | PASS |

### Live vs Mocked Distinction

- **Live backend (`http://localhost:4000`):** Verified `POST /api/enquiries` for unknown host rejects safely with HTTP `404`.
- **Stubbed backend (local `node:http` matching `public-website.routes.ts`):** Verified full inline homepage form, `/contact` preselection, disabled tenant suppression, `POST /api/enquiries` forwarding/sanitization, header stripping, honeypot/`429`/`409`/`400`/`404`/`413`, and floating/mobile contact actions.
- **Not verified in this session:** Live CRM enquiry row creation (requires an isolated published institute fixture in the live Supabase database — intentionally avoided creating test rows against unconfirmed DB) and interactive browser visual/keyboard inspection.
