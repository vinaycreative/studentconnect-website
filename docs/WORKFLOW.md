# Next.js / Web AI Development Workflow

## Purpose

This is the operating system for AI-assisted Next.js web development.

The developer provides intent and project context. The workflow owns project memory, documentation updates, technical setup, verification, and feature-development process.

**Core principle: keep developer interaction simple while keeping AI execution structured.**

## 1. Project Memory

```text
docs/
├── WORKFLOW.md
├── PROJECT.md
├── ARCHITECTURE.md
├── AI_RULES.md
├── STATE.md
├── DECISIONS.md
├── CHANGELOG.md
├── DESIGN.md
└── features/
    ├── _TEMPLATE.md
    └── <feature>.md
```

| File                 | Responsibility                                       |
| -------------------- | ---------------------------------------------------- |
| `WORKFLOW.md`        | How the AI operates                                  |
| `PROJECT.md`         | Product understanding and scope                      |
| `ARCHITECTURE.md`    | Project-specific technical foundation and boundaries |
| `AI_RULES.md`        | Non-negotiable implementation and safety rules       |
| `STATE.md`           | Current project/workflow snapshot                    |
| `DECISIONS.md`       | Important decisions and reasoning                    |
| `CHANGELOG.md`       | Meaningful completed work                            |
| `DESIGN.md`          | Design-system specification                          |
| `features/<name>.md` | Feature contract and implementation record           |

The developer does not need to manage these files individually. The AI updates project-specific documentation as required by the workflow.

### Protected workflow files

The AI must not rewrite `WORKFLOW.md`, `AI_RULES.md`, or `features/_TEMPLATE.md` merely because a project idea was provided. These define the workflow itself.

## 2. Bootstrap: Three Core Prompts

A new Next.js project reaches `PROJECT READY` through three stages:

```text
Basic Next.js project
        ↓
1. PROJECT UNDERSTANDING
        ↓
2. PROJECT / CODE SETUP
        ↓
3. DESIGN SYSTEM
        ↓
PROJECT READY
```

The developer does not need to repeat documentation instructions in every prompt. The workflow defines how the AI uses the project memory.

### Prompt 1 — Project Understanding

The developer explains the application idea and triggers Project Understanding.

The AI must:

1. Inspect the current project and workflow files.
2. Understand the product idea, users, goals, core features, scope, and constraints.
3. Populate/update the project-specific documentation required by the workflow.
4. Establish project-specific architecture from the standard foundation and project needs.
5. Record meaningful architectural decisions when required.
6. Identify required external services/APIs when necessary.
7. Update the current project state.
8. Identify the likely first feature.
9. Report genuine missing information that materially blocks setup.

The developer should not need to know which `.md` files require updates.

Do not install the full foundation or build product features during this stage.

#### Developer prompt

```text
[Explain the app/project idea here.]

Start the Project Understanding stage.
```

### Prompt 1 completion gate

Ready for Stage 2 when:

- project understanding is populated
- project-specific architecture is defined
- required decisions are recorded
- current state is updated
- first feature is identified
- no material blocker remains

## 3. Project / Code Setup

The developer triggers the second stage:

```text
Set up the project.
```

The AI uses the project memory created in Stage 1 and must:

1. Inspect the actual codebase before changing it.
2. Install required dependencies.
3. Create only the files and directories required by the approved project architecture.
4. Configure the documented libraries and tooling.
5. Configure routing, styling and other foundation capabilities required by the approved project architecture, including theme, HTTP, state, validation and forms where applicable.
6. Preserve valid existing configuration.
7. Avoid duplicate libraries/capabilities.
8. Do not build product features.
9. Verify the foundation.
10. Update relevant project state/documentation automatically.

### Stage 2 completion gate

Verify:

- dependencies work
- TypeScript/build checks pass
- app runs
- routing works
- approved theme and branding strategy works
- required architecture exists
- no product feature has been prematurely implemented
- project state is updated

## 4. Design System

The design system is a mandatory implementation gate before product UI.

The project must have either:

- a configured `docs/DESIGN.md`, or
- a design-system reference supplied by the developer from which `docs/DESIGN.md` can be established.

A default `DESIGN.md` may be used when no custom design system exists.

The developer may provide a design-system image. The AI can derive the required design specification from it and populate `DESIGN.md` using the workflow's required structure.

The AI must not invent an unrelated visual language when a design reference exists.

### Design System stage

The AI must:

1. Inspect the project's design specification/reference.
2. Identify the approved application type, layout, theme and branding requirements.
3. Establish or update docs/DESIGN.md.
4. Configure the implementation to match the documented design system.
5. Create a design-system showcase using an appropriate development-only or protected route.
6. Showcase, as applicable:
   - colors
   - typography
   - buttons
   - inputs
   - cards
   - spacing
   - radius
   - states
   - branding variations
   - other project design primitives
7. Create a minimal foundation preview appropriate to the application architecture.
8. Verify supported themes, branding configurations, responsive behavior and accessibility.
9. Update STATE.md.

Do not expose internal design-system routes publicly in production unless explicitly required.
Do not overwrite existing product routes to create a design preview.
Do not introduce theme switching unless required by the approved design system.

#### Developer prompt

```text
Set up the design system.
```

### Stage 3 completion gate

The project is PROJECT READY when:

- project documentation is initialized
- approved architecture is implemented
- required foundation dependencies/configuration work
- design system is configured
- design-system showcase works in the approved environment
- foundation preview works
- approved theme and branding strategy works
- responsive and accessibility requirements are verified
- technical checks pass
- STATE.md reports the project as ready

At this point, the developer can commit/push the initial project setup.

## 5. Feature Development

Only after `PROJECT READY` should product feature work begin.

The developer provides the feature request. The AI classifies it and uses the appropriate workflow.

### New Feature

```text
DISCOVER
→ DEFINE
→ PLAN
→ HUMAN PLAN REVIEW
→ IMPACT / ARCHITECTURE CHECK
→ DESIGN
→ BUILD
→ SLICE VERIFY
→ FINAL VERIFY
→ REGRESSION CHECK
→ POLISH
→ COMPLETE
```

### Trivial

```text
Discover → Build → Verify → Complete
```

### Small Change

```text
Discover → Short Plan → Build → Verify → Complete
```

### Bug / Investigation

```text
Discover → Investigate → Identify Cause → Fix → Verify → Complete
```

### Architectural Change

```text
Discover → Define → Impact Analysis → Plan
→ Human Approval → Decision Record
→ Build → Verify → Complete
```

The developer should not repeat workflow instructions in feature prompts.

## 6. Feature Lifecycle

### Discover

Understand the request, inspect the current implementation, validate state, check branch/worktree, inspect relevant feature documentation, identify consumers, and reuse existing patterns.

### Define

For meaningful work, establish problem, outcome, scope, requirements, acceptance criteria, and out-of-scope behavior.

### Plan

For New Features, create or update `docs/features/<slug>.md`.

### Human Plan Review

For New Features, present the plan before Build. The developer can approve, modify, or reject it.

### Impact / Architecture Check

Identify shared consumers and cross-feature effects before changing shared infrastructure or contracts.

### Design

Use `DESIGN.md` and required references. Cover hierarchy, components, interactions, states, responsiveness, accessibility, and theme behavior.

## Version Control & Branching

Before any code change, check STATE.md Active Branch.

### Branch Strategy

Create a new branch when:

- Task type is New Feature → feature/<slug>
- Task type is Architectural Change → arch/<slug>
- Task type is Bug AND active branch is main → fix/<slug>

Stay on current active branch when:

- Task type is Small Change or Trivial
- Task type is Bug AND already on a feature branch

Never commit product code directly to main.

### Commit Format

A successful prompt ends with a commit when repository changes were made. Do not create a misleading completion commit after failed verification.

```text
<type>(<scope>): <summary>
```

Types: `feat | fix | chore | arch`.

### Build

Before writing any code:

1. Inspect the actual Git branch and working tree.
2. Validate the active branch against STATE.md.
3. Determine the correct branch strategy based on task classification.
4. Create or reuse the appropriate branch according to the approved repository workflow.
5. Confirm the active branch before modifying files.

Use the approved development base branch for the project.
Never build directly on protected branches.
Do not create duplicate branches when the correct task branch already exists.
Do not discard unrelated working-tree changes.
Then implement the smallest complete slice.
Reuse existing infrastructure.
Avoid unrelated refactoring.

### Slice Verification

After each meaningful slice:

```text
Implement → Verify → Continue
```

Fix safe failures within scope; escalate failures requiring scope, architecture, or unresolved assumptions.

### Final Verification

For each important acceptance criterion record:

```text
AC-ID
Expected:
Evidence:
Result: PASS / FAIL / BLOCKED
```

Verify applicable states, navigation, data/API behavior, edge cases, theme, responsiveness, accessibility, technical checks, and regression risk.

### Complete

Update relevant project memory automatically and commit successful changes.

## 7. Verification Failure & Recovery

```text
FAIL
 ↓
Safe fix within current scope?
 ↓ YES                    ↓ NO
Fix → Re-verify       Stop → Explain → Ask
```

A failed requirement is not a Known Gap unless the developer explicitly accepts it as deferred.

Do not claim completion when acceptance criteria are unmet.

## 8. Context Loading

The AI loads minimum sufficient context.

```text
Task
 ↓
Workflow rules + current state
 ↓
Relevant project/architecture/design/feature context
 ↓
Relevant source
 ↓
Direct consumers/dependencies
 ↓
Relevant tests
```

Do not load the entire project for every task.

`STATE.md` is a snapshot and must be validated against the actual repository before consequential work.

## 9. Requirement Traceability

For New Features:

```text
REQ-01 → AC-01 → TEST-01 → Verification Evidence
```

Every important requirement should have a corresponding acceptance criterion and verification path.

## 10. Human Approval

Protected Changes require approval according to `AI_RULES.md`.

```text
Identify Change
→ Impact Analysis
→ Explain Change / Risk / Consumers
→ Get Approval
→ Record Decision
→ Implement
```

Never silently bypass this gate.

## 11. Definition of Done

### Project Setup

- Project documentation initialized
- Project-specific architecture defined
- Required foundation installed/configured
- Required folders/files created
- Design system configured
- Design-system showcase verified
- Foundation preview verified
- Approved theme and branding strategy verified
- Responsive and accessibility requirements verified
- TypeScript/build/tooling checks pass
- STATE.md says PROJECT READY

### New Feature

- Requirements completed
- Acceptance criteria pass
- Relevant states work
- Data/API behavior works
- Edge cases checked
- Navigation works
- Theme/responsive/accessibility checked as applicable
- Technical checks pass
- Regression risk checked
- Feature documentation updated
- Verification evidence recorded
- State/changelog/decisions updated when required
- Successful commit made

## 12. Session Protocol

### Start

```text
Current state
 ↓
Validate repository
 ↓
Understand task
 ↓
Classify
 ↓
Load minimum context
 ↓
Inspect implementation
 ↓
Continue
```

### End

```text
VERIFY
 ↓
UPDATE RELEVANT MEMORY
 ↓
CHANGELOG if meaningful
 ↓
DECISIONS if required
 ↓
COMMIT successful changes
```

## Golden Rules

1. The developer provides intent; the workflow manages project memory.
2. Do not make the developer manually orchestrate `.md` files.
3. Do not repeat workflow instructions in every prompt.
4. Load minimum sufficient context.
5. Validate state before consequential work.
6. Reuse before creating.
7. Respect documented architecture and decisions.
8. Treat the design system as a UI implementation gate.
9. Verify outcomes with evidence.
10. Safely self-repair within scope; escalate scope/architecture changes.
11. Keep project memory current and concise.
12. Never claim completion when acceptance criteria are unmet.
