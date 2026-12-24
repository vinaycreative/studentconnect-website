# Website API Reference

These documents describe the backend contracts consumed by `studentconnect-website`. The backend implementation is authoritative; CRM editor configuration and private backend models are not public website response contracts.

| Document | Coverage |
| --- | --- |
| [Public websites](./public-websites.md) | Public hostname resolution, published content, configuration projection, SEO, media, and enquiries |
| [Authenticated draft preview](./website-draft-preview.md) | Institute-authenticated preview response for future CRM renderer integration |

## Source revision

- Repository: `studentconnect-backend`
- Branch: `feat/websites`
- Commit: `963747d87a70a6f4c75c1dfa52ca5774cff3cd4b`
- Public routes are mounted under `/v1/public/websites`.

All API examples use sanitized fictional values. Public responses are `{ "data": ... }`; errors use `{ "error": { "code": "...", "message": "..." } }` unless otherwise noted.
