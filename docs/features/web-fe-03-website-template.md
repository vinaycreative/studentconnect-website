# Feature: WEB-FE-03 — Website Template, Branding, Header & Footer

Status: Completed (uncommitted per user instruction)

Branch: `feature/web-fe-03-website-template`

## 1. Goal

### User problem

After `WEB-FE-02` resolves the incoming hostname to an available institute website, visitors need the production website shell rendered with that institute's published branding, typography, header, navigation, footer, public contact links, and controlled logo media — without exposing private data, broken links, or cached revoked assets.

### Outcome

The initial approved production template (`modern`) with strict published global configuration integration (`GET /v1/public/websites/:slug`), safe template registry selection, validated scoped CSS branding & font tokens, a revocation-safe same-origin media proxy for controlled public assets, responsive accessible header/mobile nav/footer variants, and a clean layout-verification content area ready for `WEB-FE-04`.

## 2. User Flow

```text
Incoming HTTP request (trusted Host header)
    ↓
WEB-FE-02 hostname resolution & canonical 308 redirect
    ↓
GET /v1/public/websites/:slug (cache: 'no-store', React cache() per render)
    ├── 404 WEBSITE_NOT_FOUND ─────────→ Neutral 404 Website not found (noindex)
    ├── Slug mismatch / 5xx / timeout ─→ Neutral Temporary service error (error.tsx)
    ├── Unsupported template ID ───────→ Neutral Website currently unavailable (no fallback template)
    ↓
ModernWebsiteLayout (scoped data-appearance, data-font, validated brand CSS vars)
    ├── ModernHeader (standard | centered | compact) + MobileNavDrawer
    ├── <main> minimal safe layout-verification slot (sections arrive in WEB-FE-04)
    └── ModernFooter (standard | columns | minimal) + PrivacyPolicyDialog (when enabled & nonempty)
```

## 3. Requirements

### Must Have

- Fetch published global shell configuration from `GET /v1/public/websites/:slug` server-side with `cache: 'no-store'`.
- Verify echoed `config.slug === resolved.slug` before rendering.
- Simple template registry (`src/templates/registry.ts`) supporting only `'modern'`; unsupported template IDs fail safely to neutral `unavailable` screen without rendering an unrelated template.
- Scoped branding CSS variables (`--brand-primary`, `--brand-secondary`, WCAG contrast ink, focus ring) and font registry (`modern-sans`, `classic-serif`, `geometric-sans`) applied only inside the resolved website wrapper — keeping `not-found.tsx`, `error.tsx`, and `/design-system` tenant-neutral.
- Controlled public media rendering via same-origin streaming Route Handler `/api/website-assets/[assetId]` (`cache: 'no-store'`, tenant-resolved from trusted `Host`, UUID + MIME check, `nosniff`, `noindex`) and plain `<img>` via reusable `<PublicAssetImage />` with graceful fallback.
- Header variants (`standard`, `centered`, `compact`) honoring `show_branding`, `show_enquiry_cta`, `enquiry_cta_label`, `show_public_contact`, and `lead_generation.enabled`.
- Navigation honoring backend-provided visibility, labels, order, approved fixed routes (`/`, `/about`, `/courses`, `/faculty`, `/achievements`, `/contact`), and `aria-current="page"`.
- Accessible mobile navigation drawer reusing `@base-ui/react/dialog` `MobileNavDrawer` (trigger, keyboard, focus trap, Escape, close on link click, no overflow).
- Footer variants (`standard`, `columns`, `minimal`) honoring `institute_description`, `show_quick_links`, `show_contact`, `show_social_links`, `copyright_text`, and `privacy_link_enabled` (accessible in-page privacy policy dialog using `privacy.sections[]`, no invented `/privacy` route).
- Strictly validated `tel:`, `mailto:`, `https://wa.me/...`, and `http(s):` social links; never fabricate contact details or create enquiries from link clicks.
- Replace temporary `ResolvedWebsiteScreen` with a minimal safe layout-verification content area.

### Out of Scope

- Homepage hero and dynamic sections (`WEB-FE-04`).
- Production subpages (`/about`, `/courses`, `/courses/[slug]`, `/faculty`, `/achievements`, `/contact`) (`WEB-FE-05`).
- Admission enquiry form submissions (`WEB-FE-06`).
- Full SEO metadata, favicon metadata, sitemap, robots, and JSON-LD (`WEB-FE-07`).
- CRM draft preview integration (`WEB-FE-08`).
- Additional templates, Vercel deployment, backend/CRM changes.

## 4. Acceptance Criteria

- **AC-01:** Two institutes render distinct published branding, display name, colors, and typography with zero cross-tenant leakage.
- **AC-02:** Template identifier `'modern'` resolves to `ModernWebsiteLayout`; unsupported template identifiers render neutral `unavailable` screen without falling back to `'modern'`.
- **AC-03:** Display name fallback renders cleanly when logo is missing, invalid, cross-tenant, or fails to load/is revoked.
- **AC-04:** Header variants (`standard`, `centered`, `compact`) and footer variants (`standard`, `columns`, `minimal`) render according to published config.
- **AC-05:** Navigation preserves configured labels, ordering, visibility, excludes disabled/unsupported pages, and highlights the current route.
- **AC-06:** Mobile navigation opens/closes cleanly via trigger, Escape, backdrop, and link click with accessible labels and focus management.
- **AC-07:** Public contact & social links use only validated configured values; unsafe URL schemes (`javascript:`, `data:`) and malformed numbers are rejected.
- **AC-08:** Controlled logo media streams through `/api/website-assets/[assetId]` with `no-store`, tenant-scoped resolution, UUID/MIME validation, and immediate revocation behavior.
- **AC-09:** Privacy policy dialog displays published `privacy.sections[]` as plain text only when `footer.privacy_link_enabled` is true and sections are non-empty.
- **AC-10:** Draft edits do not appear until republished; republished branding updates immediately (`cache: 'no-store'`).
- **AC-11:** Unknown/unavailable websites retain independent neutral `404`/`error` screens unaffected by institute branding.
- **AC-12:** `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` pass.

## 5. Backend Contract Gaps & Pending Destinations

- **Student Portal URL missing in public API:** Backend exposes `header.show_student_portal_link: boolean`, but `GET /v1/public/websites/:slug` returns no portal URL. The header safely omits rendering a link until a trusted URL field or env contract is approved.
- **Privacy policy route:** No `/privacy` route exists in the approved architecture; implemented as an accessible dialog displaying published `privacy.sections[]` when enabled and non-empty.
- **Navigation destinations pending `WEB-FE-05` / `WEB-FE-06`:** Navigation links point to approved routes (`/about`, `/courses`, `/faculty`, `/achievements`, `/contact`), and the enquiry CTA links to `/contact`; those destination pages are not yet implemented and return `404` on primary hostnames until `WEB-FE-05` / `WEB-FE-06`.
- **Full favicon & SEO metadata pending `WEB-FE-07`:** `branding.favicon_url` and global `seo` fields are parsed and typed, but `<head>` metadata stays `noindex, nofollow` during `WEB-FE-03`.
- **No commit/push:** Per user instruction, repository changes are left uncommitted on `feature/web-fe-03-website-template`.

## 6. Architecture & Files

- `src/features/website/` — `types.ts`, `schema.ts`, `links.ts`, `api.ts`, `resolve.ts`, `index.ts`, `links.test.ts`, `api.test.ts` (removes unused `components/resolved-website-screen.tsx`).
- `src/app/api/website-assets/[assetId]/route.ts` — same-origin tenant-scoped `no-store` streaming image proxy.
- `src/components/common/public-asset-image.tsx` — revocation-safe `<img>` with error fallback.
- `src/components/ui/mobile-nav-drawer.tsx` — optional controlled `open`/`onOpenChange` prop added (backward-compatible).
- `src/templates/` — `types.ts`, `registry.tsx`, `modern/` (`modern-website-layout.tsx`, `modern-brand-mark.tsx`, `modern-header.tsx`, `modern-nav-links.tsx`, `modern-mobile-nav.tsx`, `modern-footer.tsx`, `privacy-policy-dialog.tsx`, `index.ts`).
- `src/app/globals.css` — ensures `[data-font]` explicitly sets `font-family: var(--font-body-active)` for scoped website font overrides.
- `src/app/page.tsx` — thin route rendering resolved `WebsiteTemplateShell` with minimal safe content area.

## 7. Completion

### Final Status

Completed on branch `feature/web-fe-03-website-template` (uncommitted and unpushed per user instruction).

### Verification Evidence

| ID | Expected | Evidence | Result |
| --- | --- | --- | --- |
| AC-01 | Two institutes render distinct branding, colors, and typography concurrently | Live `next start` against stub backend (`northside-academy` vs `riverdale-institute`): distinct `data-font`, `data-appearance`, hex vars, names, zero leakage | PASS |
| AC-02 | `'modern'` resolves; unsupported template fails safely | Live `next start`: `modern` rendered `data-template="modern"`; `classic-v9` rendered `Website currently unavailable` without `modern` shell | PASS |
| AC-03 | Display name fallback works when logo missing/invalid/revoked | Unit (`links.test.ts`), stubbed `next start` (`riverdale-institute` logo-less), and `<PublicAssetImage>` `onError` fallback | PASS |
| AC-04 | Header (`standard`, `centered`, `compact`) & footer (`standard`, `columns`, `minimal`) variants render | Live `next start` verified all 3 header variants and all 3 footer variants via `data-header-layout` / `data-footer-layout` | PASS |
| AC-05 | Navigation preserves labels/order/visibility, excludes disabled, marks current page | Unit (`links.test.ts`) + live `next start`: `Programs` shown, `Hidden Faculty` excluded, `aria-current="page"` set | PASS |
| AC-06 | Mobile navigation drawer accessibility & close-on-navigate | Built on `@base-ui/react/dialog` `MobileNavDrawer` with controlled `open`/`onOpenChange`, Escape/backdrop/link close, `44×44` targets | PASS (code/build verified; interactive click/focus browser pass not run) |
| AC-07 | Contact & social links validate schemes and reject unsafe URLs | Unit (`links.test.ts`) + live `next start`: `tel:`, `mailto:`, `https://wa.me/...`, `https://instagram.com/...` rendered; `javascript:alert(1)` stripped | PASS |
| AC-08 | Asset proxy enforces `no-store`, tenant isolation, UUID/MIME checks, immediate revocation | Live `next start` `/api/website-assets/[assetId]` returned PNG + `no-store`/`nosniff`/`noindex`; cross-tenant, bad UUID, `text/html` MIME, and revoked asset all returned `404` | PASS |
| AC-09 | Privacy policy dialog renders only when enabled & non-empty | Live `next start`: shown for `northside-academy` (enabled + sections), omitted for `riverdale-institute` (disabled) and `compact-site` (empty sections) | PASS |
| AC-10 | Republished branding updates immediately (`no-store`) | Live `next start`: changing `display_name` reflected on immediate next request | PASS |
| AC-11 | Unknown/unavailable websites stay tenant-neutral | Live `next start` (stub + live `localhost:4000`): HTTP `404` "Website not found" with no institute branding; `/design-system` returned `404` in production | PASS |
| AC-12 | Technical checks pass | `npm test` (47/47), `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm run build` | PASS |

### Live vs Mocked Distinction

- **Live backend (`http://localhost:4000`):** Verified unknown hostname returns neutral HTTP `404` "Website not found".
- **Stubbed backend (local `node:http` matching `public-website.service.ts`):** Verified dual-institute branding/fonts/variants, unsupported template rejection, asset proxy streaming/security/revocation, unsafe URL stripping, privacy policy gating, and immediate republish updates.
- **Not run in this session:** Interactive browser visual/keyboard inspection across mobile, tablet, and desktop viewports.
