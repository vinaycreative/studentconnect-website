# Design System

> Configured during **BOOT-03 — Design System** (2026-12-24).
> This document is the single source of truth for StudentConnect Website's visual foundation.

## Design Configuration

- **Application Type:** Public Website (multi-tenant educational institute websites)
- **Mode:** Configurable branding on a clean light canvas
- **Theme:** Configurable Branding (no Light/Dark/System switching; no `next-themes`)
- **Fonts:** Backend-supported font registry via `next/font/google`:
  - `modern-sans` (default, preloaded) → **Inter**
  - `classic-serif` (`preload: false`) → **Lora** (display/headings) + **Inter** (body)
  - `geometric-sans` (`preload: false`) → **Plus Jakarta Sans** (display + body)
- **Icons:** `lucide-react`
- **Component Library:** Minimal shadcn-compatible primitives in `src/components/ui/` (+ `@base-ui/react/dialog` for accessible `MobileNavDrawer`)
- **Branding:** Runtime validated CSS custom properties from backend `appearance` (`primary_color`, `secondary_color`, `font`, `option`)
- **Layout:** Public Website (`header` → `main` sections → `footer`), no dashboard sidebar
- **Showcase Route:** `/design-system` (**dev-only**; returns generic HTTP `404` when `NODE_ENV === "production"`)

---

## 1. Branding & Runtime Validation Contract

Only actual backend-supported `appearance` fields are configurable (`studentconnect-backend/src/modules/websites/website-configuration.schema.ts`):

| Field | Allowed Values | Default |
| --- | --- | --- |
| `primary_color` | 6-digit hex (`/^#[0-9a-fA-F]{6}$/`) | `#1f4b99` |
| `secondary_color` | 6-digit hex (`/^#[0-9a-fA-F]{6}$/`) | `#f0a23b` |
| `font` | `modern-sans` \| `classic-serif` \| `geometric-sans` | `modern-sans` |
| `option` | `clean` \| `warm` \| `bold` | `clean` |

Implementation: [branding.ts](file:///Users/vinay/Workspace/vinaycreative/Student-Connect/studentconnect-website/src/lib/branding.ts) (`buildBrandStyle`, `resolveAppearance`, `getAccessibleForeground`, `resolveFocusRingColor`, `getContrastRatio`).

- Invalid or untrusted values fall back field-by-field to safe defaults without throwing or injecting arbitrary CSS.
- Foreground ink (`#ffffff` vs `#111827`) is selected automatically per brand color using WCAG 2.1 relative luminance for maximum contrast.
- Focus ring falls back to `#111827` if `primary_color` has contrast `< 3.0:1` against `#ffffff`.
- Arbitrary user CSS, JavaScript, and external font URLs are prohibited.

---

## 2. Semantic Color System (`src/app/globals.css`)

Never hardcode presentation colors inside components; always use semantic Tailwind classes mapped through `@theme inline`.

| Role | Tailwind Token | CSS Variable | Default | Usage |
| --- | --- | --- | --- | --- |
| Background | `bg-background` | `--background` | `#ffffff` | Main page canvas |
| Foreground | `text-foreground` | `--foreground` | `#18181b` | Primary text |
| Card | `bg-card` | `--card` | `#ffffff` | Card surfaces |
| Muted | `bg-muted` | `--muted` | `#f4f4f5` | Alternating sections, skeletons |
| Muted Foreground | `text-muted-foreground` | `--muted-foreground` | `#52525b` | Supporting/helper text |
| Surface Tinted | `bg-surface-tinted` | `--surface-tinted` | `#f8fafc` | Subtle option-tinted bands |
| Primary | `bg-primary` | `--brand-primary` | `#1f4b99` | Primary CTAs, accents, active states |
| Primary Foreground | `text-primary-foreground` | `--brand-primary-foreground` | `#ffffff` | Auto WCAG ink on primary |
| Secondary | `bg-secondary` | `--brand-secondary` | `#f0a23b` | Secondary CTAs, highlights |
| Secondary Foreground | `text-secondary-foreground` | `--brand-secondary-foreground` | `#111827` | Auto WCAG ink on secondary |
| Border / Input | `border-border` / `border-input` | `--border` / `--input` | `#e4e4e7` / `#d4d4d8` | Dividers & form borders |
| Focus Ring | `ring-ring` | `--brand-ring` | `#1f4b99` | Keyboard focus indicator |

### Semantic Status Colors (fixed across all institutes)

- **Success:** `bg-success` (`#15803d`), `bg-success-subtle` (`#f0fdf4`), `text-success`
- **Warning:** `bg-warning` (`#b45309`), `bg-warning-subtle` (`#fffbeb`), `text-warning`
- **Error / Destructive:** `bg-destructive` (`#dc2626`), `bg-destructive-subtle` (`#fef2f2`), `text-destructive`
- **Info:** `bg-info` (`#1d4ed8`), `bg-info-subtle` (`#eff6ff`), `text-info`

### Appearance Option Modifiers (`data-appearance`)

| Option | Muted Surface | Tinted Surface | Border | Card Radius | Control Radius | Heading Weight |
| --- | --- | --- | --- | --- | --- | --- |
| `clean` | `#f4f4f5` | `#f8fafc` | `#e4e4e7` | `0.75rem` | `0.5rem` | `700` |
| `warm` | `#f7f3ee` | `#fbf8f3` | `#e7dfd4` | `1rem` | `0.625rem` | `600` |
| `bold` | `#f1f5f9` | `#eef2ff` | `#cbd5e1` | `0.5rem` | `0.375rem` | `800` |

---

## 3. Typography

Configured in [fonts.ts](file:///Users/vinay/Workspace/vinaycreative/Student-Connect/studentconnect-website/src/lib/fonts.ts).

- `modern-sans` uses `Inter` (`preload: true`).
- `classic-serif` uses `Lora` (`preload: false`) for `h1`–`h4` / `font-display` paired with `Inter` for body copy.
- `geometric-sans` uses `Plus Jakarta Sans` (`preload: false`) for headings and body copy.
- Setting `preload: false` on non-default font combinations prevents unused font downloads on default visitors' pages.

### Responsive Scale

| Role | Classes | Notes |
| --- | --- | --- |
| Display / Hero | `font-display text-4xl md:text-5xl leading-tight tracking-tight font-[var(--heading-weight)]` | Hero headlines |
| H1 / Section Title | `text-3xl md:text-4xl leading-tight tracking-tight font-[var(--heading-weight)]` | Page headings |
| H2 | `text-2xl md:text-3xl leading-snug font-semibold tracking-tight` | Section headings |
| H3 / Card Title | `text-lg leading-snug font-semibold tracking-tight` | Card headings |
| Body Large | `text-lg leading-relaxed text-muted-foreground` | Lead copy |
| Body | `text-base leading-relaxed` | Standard prose |
| Body Small | `text-sm text-muted-foreground` | Helper/supporting text |
| Label | `text-sm font-medium leading-none` | Form labels |
| Caption | `text-xs text-muted-foreground` | Metadata, hints |

---

## 4. Layout Primitives & Alignment

Shared primitives in `src/components/common/`:

- **`Container`** (`container.tsx`): `max-w-7xl mx-auto w-full px-4 sm:px-6 md:px-8` (sizes: `narrow`, `default`, `wide`). Future `<header>`, `<main>` sections, and `<footer>` must share this container alignment.
- **`Section`** (`section.tsx`): full-width background tones (`default`, `muted`, `tinted`, `primary`), responsive vertical padding (`compact`, `default`, `spacious`), wraps `Container`.
- **`SectionHeading`** (`section.tsx`): optional eyebrow, heading (`h1`/`h2`/`h3`), description, `left`/`center` alignment.
- **`ResponsiveGrid`** (`section.tsx`): mobile-first `grid-cols-1` scaling across `sm:` and `lg:` (`columns={2 | 3 | 4}`).

No dashboard sidebar or application shell.

---

## 5. UI Primitives (`src/components/ui/`)

| Component | File | Rendering | Key States / Notes |
| --- | --- | --- | --- |
| `Button` / `buttonVariants` | `button.tsx` | Server | `default`, `secondary`, `outline`, `ghost`, `destructive`, `link`; `sm`/`default`/`lg`/`icon`; `loading` (`aria-busy`), `disabled`, focus ring |
| `Input` | `input.tsx` | Server | Default, focus ring, disabled, `aria-invalid` error border, `h-11` mobile / `h-10` desktop |
| `Textarea` | `textarea.tsx` | Server | Default, focus ring, disabled, `aria-invalid` |
| `Select` | `select.tsx` | Server | Native accessible `<select>` + Lucide `ChevronDown`, focus ring, disabled, `aria-invalid` |
| `Checkbox` | `checkbox.tsx` | Server | Native accessible `<input type="checkbox">` with brand-checked fill & focus ring |
| `Label` | `label.tsx` | Server | Supports `required` indicator with screen-reader text |
| `Card` (+ Header/Title/Description/Content/Footer) | `card.tsx` | Server | Option-reactive radius & surface tokens |
| `Badge` / `badgeVariants` | `badge.tsx` | Server | `default`, `secondary`, `muted`, `outline`, `success`, `warning`, `destructive`, `info` |
| `Separator` | `separator.tsx` | Server | Horizontal/vertical, decorative or semantic |
| `Skeleton` | `skeleton.tsx` | Server | `animate-pulse motion-reduce:animate-none` |
| `MobileNavDrawer` | `mobile-nav-drawer.tsx` | Client | Accessible `@base-ui/react/dialog` drawer: 44×44 touch targets, focus trap, Escape close, scroll lock, reduced-motion safe |

---

## 6. Responsive, Motion & Accessibility Rules

- **Mobile-first breakpoints:** default (`< 768px`), `md:` (`≥ 768px`), `lg:` (`≥ 1024px`), `xl:` (`≥ 1280px`).
- **Touch targets:** Interactive mobile controls aim for `40–44px` minimum height (`h-11` inputs/selects/CTAs on mobile, `min-h-[44px] min-w-[44px]` drawer trigger & close buttons).
- **Horizontal overflow:** `overflow-x: clip` on `body`; fluid grids & wrapped toolbars.
- **Reduced motion:** Global `@media (prefers-reduced-motion: reduce)` rule in `globals.css` plus `motion-reduce:` Tailwind utilities disable animations/transitions cleanly.
- **Keyboard & focus:** All interactive primitives display `focus-visible:ring-2 ring-ring` with luminance-verified ring color.
- **Showcase protection:** `/design-system` returns `404` in production (`NODE_ENV === "production"`) and emits `noindex, nofollow` in development.

---

## 7. AI Implementation Checklist

Before implementing public website UI:

1. Reuse `Container`, `Section`, `SectionHeading`, `ResponsiveGrid`, and `src/components/ui/*`.
2. Apply institute branding solely via `buildBrandStyle(appearance)` + `getFontClassName(font)` + `data-appearance` / `data-font`.
3. Never hardcode brand colors, invent unsupported appearance fields, inject raw CSS, or add `next-themes`.
4. Keep components Server Components by default; mark `'use client'` only where interaction requires it.
5. Verify mobile/tablet/desktop layout, keyboard focus, contrast, and reduced-motion behavior.
