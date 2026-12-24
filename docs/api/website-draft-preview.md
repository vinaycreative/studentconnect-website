# Authenticated Website Draft Preview

Source: `studentconnect-backend`, branch `feat/websites`, commit `963747d87a70a6f4c75c1dfa52ca5774cff3cd4b`.

This contract is separate from every public website route. It is an institute-authenticated backend preview for future CRM/website renderer integration; it is not a public share URL, published content endpoint, or token-only preview.

## `GET /v1/institutes/:instituteId/website/preview`

Requires the institute bearer token, institute context, and all of `website.read`, `website.preview`, and `website.content.read`. The institute must also pass active-subscription and `website.enabled` entitlement middleware. There is no request body or query schema.

Response headers are `Cache-Control: private, no-store, max-age=0`, `Pragma: no-cache`, and `X-Robots-Tag: noindex, nofollow, noarchive`.

Success envelope:

```json
{
  "data": {
    "website": { "id": "d0b2e1a1-c619-4a58-9617-c09379f721ef", "slug": "northside-academy", "status": "draft" },
    "draft_revision": 7,
    "snapshot": {
      "schema_version": 2,
      "snapshot_schema_version": 1,
      "template": "modern",
      "website_identity": { "slug": "northside-academy" },
      "effective_navigation": [],
      "pages": [],
      "content": { "courses": [], "faculty": [], "branches": [], "achievements": [], "testimonials": [] },
      "asset_references": []
    },
    "validation": { "can_publish": false, "errors": [], "warnings": [], "suppressed": [] },
    "effective_availability": { "available": false, "reason": "published_snapshot_invalid" },
    "asset_previews": {}
  }
}
```

The snapshot is composed from current draft configuration and content, normalized for renderer use; its arrays and exact values depend on the institute's configured draft. Preview asset references may be mapped in `asset_previews` to short-lived `{ "url", "expires_in_seconds" }` values. A concurrent asset revocation is omitted rather than returning its URL. Treat every URL as private and temporary.

Relevant errors include `401` for missing/invalid auth, `403` for missing permissions, inactive subscription, or missing entitlement, `404 WEBSITE_NOT_CONFIGURED` when no website exists, and standard internal errors. Never expose preview responses to visitors, include them in public SEO/sitemaps, or cache them. This endpoint does not establish a cross-app preview ticket/session; WEB-FE-08 still needs an approved cross-app auth contract before public renderer reuse.
