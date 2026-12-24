# Architecture

This file is the single source of truth for the technical stack and boundaries.

## Standard Foundation

The following standards define the default technical foundation.

Project Understanding must establish the actual project requirements before dependencies are installed.

| Area           | Standard                                  | Requirement                    |
| -------------- | ----------------------------------------- | ------------------------------ |
| Framework      | Next.js (App Router)                      | Required                       |
| Language       | TypeScript                                | Required                       |
| Routing        | Next.js App Router                        | Required                       |
| Styling engine | Tailwind CSS v4                           | Required                       |
| UI Components  | shadcn/ui                                 | As needed                      |
| Theme          | next-themes + semantic CSS variables      | Project-specific               |
| Icons          | lucide-react                              | As needed                      |
| Fonts          | next/font                                 | Default                        |
| Images         | next/image                                | Where appropriate              |
| HTTP           | Native Fetch or Axios via lib/http.ts     | Project-specific               |
| Server state   | Server Components / TanStack Query v5     | Project-specific               |
| Client state   | React state / Zustand                     | Project-specific               |
| Validation     | Zod                                       | At relevant runtime boundaries |
| Forms          | React Hook Form + Zod                     | As needed                      |
| Toasts         | shadcn/ui Sonner                          | As needed                      |
| Dates          | date-fns                                  | As needed                      |
| API pattern    | Next.js Route Handlers / Separate backend | Project-specific               |

The Standard Foundation defines available defaults, not a mandatory dependency installation list.

During Project Understanding, determine:

- Application type and rendering strategy.
- HTTP client strategy.
- Server and client state requirements.
- Theme requirements.
- Authentication requirements.
- Required external services.
- Required foundation dependencies.

Record the approved choices under Project-Specific Architecture.

Install only dependencies required by the approved architecture.

Do not hardcode package versions in this master template. Resolve compatible versions against the project's Next.js version.

## Data Flow

Choose the data flow according to the approved application architecture.

### Server-rendered data flow

```text
Route / Server Component
      ↓
Feature API Service
      ↓
Server-side HTTP Client
      ↓
Backend API
      ↓
Rendered Response
```

Use this pattern for server-rendered pages, public websites, SEO-sensitive content and other server-side data requirements.

### Client-side data flow

```text
Page / Client Component
      ↓
Feature Hook
      ↓
TanStack Query (when required)
      ↓
Feature API Service
      ↓
lib/http.ts
      ↓
Backend API
```

Use this pattern for interactive applications requiring client-side server state, mutations, refetching and synchronization.

### Rules

- Prefer Server Components unless client-side interaction is required.
- Use the approved HTTP client through shared infrastructure.
- Keep feature-specific API operations inside the relevant feature.
- Do not introduce client-side state management for server-rendered data without a documented requirement.
- Do not expose server-only credentials or private configuration to client components.
- Define caching and revalidation according to project requirements.
- Do not duplicate backend business logic in frontend components.

Pages and components must never call Axios directly.

## Server-Side Data Flow

When API-backed server logic exists, use this boundary unless the project-specific architecture explicitly defines another pattern:

```text
API Route / Controller
      ↓
Authentication / Authorization
      ↓
Request Validation
      ↓
Service / Use Case
      ↓
Repository / Data Access
      ↓
Database / External Service
```

Keep route/controller code thin. Put reusable or materially complex business rules in service/use-case code.

## State Ownership

```text
Server Components / Server-side fetching
→ Server-rendered API data

React state
→ Local component state

URL parameters
→ Shareable navigation, filters and search state

Zustand (when required)
→ Shared client/application state

TanStack Query (when required)
→ Client-side server/API state

localStorage / sessionStorage
→ Persistent non-sensitive client data

HTTP-only cookies / server session
→ Sensitive credentials, tokens and authentication state
```

Use the simplest state mechanism that satisfies the requirement.

Do not install Zustand or TanStack Query unless the approved architecture requires them.

Do not duplicate server state in client stores without a documented reason.

Keep server-only data and credentials outside client-side state.

Do not duplicate server state in Zustand without a documented reason.

## Styling & Theme

Tailwind CSS v4 is the default styling system.
Use shadcn/ui for relevant reusable UI primitives.
Use semantic design tokens rather than hardcoded presentation values.
The theme strategy is project-specific and may include:

- Light-only theme.
- Dark-only theme.
- Light / Dark / System switching.
- Configurable branding.
- Template-defined appearance.

Use next-themes only when runtime theme switching is required.

The approved theme strategy must be documented in DESIGN.md.

Project-specific branding values may populate validated semantic design tokens.

Do not introduce theme switching when the product does not require it.

## UI Defaults

- Use shadcn/ui for relevant common primitives.
- components/ui/ contains shadcn/ui primitives.
- components/common/ contains reusable custom UI.
- Use Lucide React when icons are required.
- Use Next.js Image where compatible with image delivery, caching and security requirements.
- Use Sonner when toast notifications are required.
- Use Server Components by default.
- Introduce Client Components only where interaction or browser APIs require them.
- Follow the approved project-specific design system.

## Forms & Validation

Use native form handling or React Hook Form according to form complexity and approved project architecture.
Use Zod for relevant form validation and runtime data boundaries.
Do not introduce form libraries when native form handling satisfies the requirements.
Server-side validation remains authoritative.

## Project Structure

The following structure is a reference, not a mandatory directory checklist.
Create files and directories only when required by the approved project architecture.
Hooks, stores, query-client configuration and other optional infrastructure must not be created unless needed.
Project-specific folders such as templates/, layouts/ or server/ may be introduced when justified and approved.
Do not create empty modules for future functionality.

```text
src/
├── app/
├── features/
│   └── <feature-name>/
│       ├── api.ts
│       ├── components/
│       ├── hooks/
│       ├── store.ts
│       ├── schema.ts
│       ├── types.ts
│       └── index.ts
├── components/
│   ├── ui/
│   └── common/
├── lib/
│   ├── http.ts
│   ├── query-client.ts
│   ├── env.ts
│   └── utils.ts
├── store/
├── hooks/
├── types/
└── styles/

design/
├── system/
└── screens/

docs/
├── DESIGN.md
└── ...
```

## Boundaries

- `app/` contains routes and thin page composition.
- Feature business logic belongs in `features/<feature-name>/`.
- Feature components are private.
- Feature API calls live in `api.ts`.
- `lib/` contains infrastructure.
- `components/ui/` contains shadcn/ui primitives.
- `components/common/` contains custom shared UI.

## Project-Specific Architecture

> If any required section remains placeholder text, stop before dependent New Feature/foundation work. Do not invent base URLs, authentication, or external services.

### Application Type

[Dashboard / Public Website / E-commerce / Hybrid / Other]

### Rendering Strategy

[Server-rendered / Client-rendered / Static / Hybrid. Explain the selected strategy and boundaries.]

### Approved Foundation

[List required dependencies and their purpose. Explicitly identify optional or excluded foundation technologies where relevant.]

### HTTP Strategy

[Native Fetch / Axios / Other approved approach. Define server-side and client-side usage.]

### State Management

[Local state, URL state, server state and shared client state requirements.]

### Theme Strategy

[Light-only / Dark-only / Light-Dark-System / Configurable Branding / Template-defined.]

### Caching Strategy

[Request caching, persistent caching, revalidation, invalidation and data isolation requirements.]

### Deployment Strategy

[Hosting provider, application deployment model, domains and environment boundaries.]

### API pattern

[Next.js API Routes / Separate Node.js + Express backend at [URL]]

### Feature folders

[List actual feature folders and responsibilities.]

### External services

[List services and purpose. Write `None` if none.]

### Authentication

[Authentication strategy.]

### API notes

[Base URL, authentication method, endpoint groups, caching/pagination. Write `None` if no external API.]

### Persistence

[What is persisted, mechanism, and why. Write `None` if nothing persists.]

### Server Boundaries

[Where authentication/authorization, request validation, business logic, data access, and error normalization live.]

## Architectural Decisions

Important choices are recorded in `DECISIONS.md`.

Do not silently change this architecture.
