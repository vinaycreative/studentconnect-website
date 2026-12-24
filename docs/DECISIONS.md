# Decisions

This file records important product and technical decisions.

It is append-only. Never edit or delete an old decision.

## Rules

- Entries are sequential integers: [000], [001], [002].
- Never reuse a number.
- Never edit or delete historical decision entries.
- If a decision changes, create a new entry.
- Reference the previous decision in the new entry's Supersedes field.
- A decision referenced by a later valid superseding decision is considered superseded.
- Determine the effective decision from the complete decision history.
- Record Protected Changes and significant inferences that materially affect architecture, contracts, or scope.

## Entry Template

```text
## [NNN] — [Decision Title]

**Date:** [YYYY-MM-DD]

**Status:** Active

**Supersedes:** None

**Decision**

[What was decided.]

**Why**

[Why.]

**Rejected**

[What was considered and rejected, if meaningful.]

**Impact**

[Files, patterns, future constraints.]
```

## [001] — API Pattern Selection

**Date:** [YYYY-MM-DD]

**Status:** [Active / Superseded]

**Supersedes:** None

**Decision**

[Next.js API Routes / Separate Node.js + Express backend]

**Why**

[Reasoning.]

**Rejected**

[Alternative.]

**Impact**

- `ARCHITECTURE.md` Project-Specific Architecture section updated.
- Feature `api.ts` files call the selected API boundary.
