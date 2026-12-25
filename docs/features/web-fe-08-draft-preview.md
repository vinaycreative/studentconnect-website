# WEB-FE-08 — Complete Deferred Secure Preview Integration

Status: Website-side implementation complete; WEB-CRM-11 launch wiring and full two-institute browser verification remain pending.

Branch: `feature/web-fe-08-preview-contract-integration` (based on `features/website`)

## Confirmed backend contract

Verified against WEB-BE-13 source and `studentconnect-backend/docs/api/websites.md`:

- CRM creates a one-use ticket with `POST /v1/institutes/:instituteId/website/preview-sessions` and `{ expected_revision }` (120-second ticket). The response also returns a CRM-only `session_id` locator for authenticated revocation; the website exchange does not receive or use it.
- Website server exchanges it with `POST /v1/public/website-previews/exchange` and receives a 600-second preview credential plus cookie metadata.
- `GET /v1/public/website-previews/current` returns the current saved draft, `draft_revision`, `asset_url_template`, validation messages and expiry. It excludes unsaved editor state and signed storage URLs.
- `GET /v1/public/website-previews/assets/:assetId` rechecks session, tenant, current snapshot reference, asset eligibility and private storage metadata on every request.
- CRM can revoke a preview session through the backend management endpoint using the returned `session_id`. The identifier itself grants no authority. Website does not hold CRM institute credentials and cannot invoke that endpoint.

The backend's existing institute-authenticated preview endpoint and public published website API remain unchanged.

## Implemented

- `/preview/launch?ticket=...` validates the ticket format, exchanges it server-to-server, sets a host-only `HttpOnly; SameSite=None; Partitioned; Path=/preview` cookie capped at backend expiry, then responds `303 /preview` to remove the ticket from the final URL. Exchange errors fail closed to the neutral preview screen.
- Cookie `Secure` follows backend metadata; localhost also enables it because partitioned cookies require Secure. Website code never passes the credential to client components or puts it in a URL.
- Existing `/preview` and `/preview/[...slug]` routes now request the latest authorized saved draft server-side with `cache: no-store`. `draft_revision` is passed to the public renderer config as `content_revision`.
- Existing production template, sections, page views, preview navigation and side-effect guards are reused. Draft SEO remains noindex; enquiry submissions, phone, email, WhatsApp, maps and social actions remain inert in preview.
- Draft images use same-origin `/preview/assets/:assetId`; this server route forwards the credential only to the protected backend asset endpoint and returns allowlisted JPEG/PNG/WebP bytes with private no-store and `nosniff`. No signed storage URL reaches the browser or image optimizer.
- `/preview/session/clear` expires the local cookie. Unauthorized, forbidden, missing and service error states remain neutral and never fall back to public published content.
- `/preview/**` retains no-store/noindex/referrer restrictions and frame embedding is denied unless the build has explicit `CRM_PREVIEW_ALLOWED_ORIGINS`.

## Refresh, expiry and handoff to WEB-CRM-11

Refreshing or navigating a preview route re-fetches the latest saved draft under the existing session; no editor state is transmitted. The backend session has fixed 10-minute validity with no sliding renewal. On expiry/revocation, the viewer sees a safe authorization state, can clear the cookie, and must return to CRM to request a new ticket. CRM should launch the ticket URL as top-level navigation or an iframe when partitioned cookies and configured frame origins are supported. It should reload the iframe after a successful draft save to show the new saved revision.

Set `BACKEND_API_BASE_URL` to the matching backend and `CRM_PREVIEW_ALLOWED_ORIGINS` at website build time for each environment. Production requires HTTPS and explicit approved CRM origins. `SameSite=None; Partitioned; Secure` is the cross-site iframe strategy, but browser settings can block third-party cookies; a top-level first-party fallback remains necessary in those browsers. This repo's tests do not establish compatibility across Safari/Firefox/Chrome policy variants.

## Verification and limits

- `npm test`: 79/79 passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed with no errors or warnings.
- `npm run build`: passed; Next lists `/preview`, `/preview/[...slug]`, `/preview/launch`, `/preview/assets/[assetId]`, and `/preview/session/clear` as dynamic routes.
- Confirmed updated local backend source on port 4001 includes WEB-BE-13; health succeeds and an invalid exchange returns generic `401 WEBSITE_PREVIEW_TICKET_INVALID`.
- No authorized CRM user session or isolated two-institute fixtures were available to mint tickets. Therefore successful launch, real draft rendering, asset authorization/revocation, cross-tenant denial, session revocation/expiry, browser embedding, responsive visual parity and complete WEB-FE-10 regression scenarios are not verified here. The running backend on port 4000 is older and does not serve the WEB-BE-13 exchange endpoint.
- Local production HTTP check on port 3003 (built with `CRM_PREVIEW_ALLOWED_ORIGINS=http://localhost:3001`): `/preview` returned 200 with neutral unauthorized state and private/no-store, noindex, no-referrer and `frame-ancestors 'self' http://localhost:3001`; malformed and backend-rejected launch tickets returned 303 to clean `/preview` and expired the preview cookie; malformed asset ID returned 404. Direct invalid exchange against updated backend port 4001 returned generic 401 `WEBSITE_PREVIEW_TICKET_INVALID`.
- M05-FINAL local runtime check: restarted the development server on port 3002 with `CRM_PREVIEW_ALLOWED_ORIGINS=http://localhost:3001` and confirmed `/preview` and invalid-ticket launch responses retain private/no-store/noindex policy while setting only the approved CRM origin as the preview frame ancestor. The website does not receive or use the CRM-only `session_id` returned by ticket issuance.

No backend or CRM files were changed. No database or dependency changes were made.
