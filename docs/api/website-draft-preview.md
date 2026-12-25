# Secure Website Draft Preview (WEB-BE-13)

Source of truth: `studentconnect-backend/docs/api/websites.md`, WEB-BE-13. This contract is separate from public published website endpoints and the older institute-authenticated `GET /v1/institutes/:instituteId/website/preview` endpoint.

## Launch ticket and exchange

CRM requests `POST /v1/institutes/:instituteId/website/preview-sessions` with its normal institute bearer and `{ "expected_revision": 12 }`. Backend checks `website.read`, `website.preview`, `website.content.read`, active subscription, website entitlement and current saved revision. Success returns `{ session_id, ticket, expires_in_seconds: 120, preview_origin }`. The `session_id` is returned to the authenticated CRM caller for explicit revocation and is not a credential. It is not sent to or consumed by the website app. Stale revision returns `409 WEBSITE_DRAFT_REVISION_CONFLICT`.

The browser navigates to `GET https://<website-origin>/preview/launch?ticket=<ticket>`. Website server exchanges it with `POST /v1/public/website-previews/exchange` and `{ "ticket": "..." }`; no CRM bearer is sent. A successful response contains a 43-character `preview_credential`, `expires_in_seconds: 600`, `preview_origin` and cookie metadata. Invalid, expired or replayed tickets return generic `401 WEBSITE_PREVIEW_TICKET_INVALID`. The website responds with `303 /preview` and sets the credential in a host-only `HttpOnly; SameSite=None; Partitioned; Path=/preview` cookie, `Max-Age` at most 600 seconds, and `Secure` for HTTPS (also enabled on localhost because Partitioned cookies require Secure). It omits `Domain`. The ticket is not retained in the final browser URL.

## Latest saved draft

`GET /v1/public/website-previews/current` requires `Authorization: Bearer <preview_credential>` server-to-server. It returns `{ website, draft_revision, snapshot, asset_url_template, validation: { errors, warnings, suppressed }, expires_at }`. It returns the latest saved draft only; it does not accept unsaved CRM editor state. Backend rechecks the originating CRM session, member, permissions, institute and website eligibility on every request. Responses are private, no-store and noindex.

## Private assets

`GET /v1/public/website-previews/assets/:assetId` accepts the same credential and streams only an eligible asset referenced in the currently composed authorized snapshot. Revoked, unreferenced, cross-tenant and non-website private assets return `404 WEBSITE_PREVIEW_ASSET_NOT_FOUND`. Website pages reference assets through their own `/preview/assets/:assetId` handler; this handler forwards the backend credential server-side and returns allowlisted image bytes with private no-store and `nosniff`. Backend signed storage URLs are not exposed.

## Session lifecycle and limits

Preview credentials are fixed at 10 minutes, do not slide or refresh, and are accepted only by the preview snapshot and asset endpoints. CRM can revoke a session with `DELETE /v1/institutes/:instituteId/website/preview-sessions/:sessionId` using the `session_id` returned to the authenticated CRM caller; the ID alone grants no access or revocation authority. Membership, permission, institute and entitlement changes are also rechecked. Website cannot call that management route because it does not hold CRM institute credentials. After expiry or revocation, the viewer must return to CRM and request a new ticket.

`SameSite=None; Partitioned; Secure` supports modern cross-site iframe use, but browser third-party-cookie settings may still block it. Use a top-level first-party preview fallback where partitioned cookies are unsupported. `/preview/**` frame embedding remains denied unless `CRM_PREVIEW_ALLOWED_ORIGINS` was set at website build time to explicit approved origins. Configure the website preview origin and CRM origins per environment; production requires HTTPS. Public website APIs, SEO and asset delivery remain separate and unchanged.
