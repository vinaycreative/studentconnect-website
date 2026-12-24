# Design System

> Default visual foundation for Next.js + Tailwind CSS + shadcn/ui projects.
> Project-specific design decisions can extend or override these defaults.

## Design Mode

The following values are defaults and may be overridden during Project Understanding or Design System setup.

- **Application Type:** [Dashboard / Public Website / E-commerce / Hybrid / Other]
- **Mode:** default
- **Theme:** [Light / Dark / System / Configurable Branding / Template-defined]
- **Font:** Inter (default)
- **Icon:** Lucide
- **Component Library:** shadcn/ui where required
- **Branding:** [Fixed / Configurable]
- **Layout:** [Application Shell / Public Website / Custom]

The approved project-specific design configuration takes precedence over the defaults in this document.

Do not introduce dashboard layouts, theme switching or fixed branding unless required by the project.

---

## 1. Semantic Color System (shadcn/ui CSS Variables)

Use semantic design tokens instead of hardcoded presentation colors in UI components.
For projects supporting multiple themes, ensure tokens work across all supported themes.
For projects supporting configurable branding, validated branding values may populate semantic CSS variables at runtime.
Maintain readable contrast, accessible interaction states and safe fallback values.
The following Zinc theme is the default reference. Project-specific design systems may override these values.

**Default Theme (Zinc):**

| Role        | Tailwind Class                               | Light Mode (HSL) | Dark Mode (HSL)  | Usage                     |
| ----------- | -------------------------------------------- | ---------------- | ---------------- | ------------------------- |
| Background  | `bg-background`                              | `0 0% 100%`      | `240 10% 3.9%`   | Main page backgrounds     |
| Foreground  | `text-foreground`                            | `240 10% 3.9%`   | `0 0% 98%`       | Primary text              |
| Primary     | `bg-primary text-primary-foreground`         | `240 5.9% 10%`   | `0 0% 98%`       | Main CTA buttons          |
| Secondary   | `bg-secondary text-secondary-foreground`     | `240 4.8% 95.9%` | `240 3.7% 15.9%` | Secondary buttons         |
| Muted       | `bg-muted text-muted-foreground`             | `240 4.8% 95.9%` | `240 3.7% 15.9%` | Subtle backgrounds        |
| Accent      | `bg-accent text-accent-foreground`           | `240 4.8% 95.9%` | `240 3.7% 15.9%` | Hover states              |
| Destructive | `bg-destructive text-destructive-foreground` | `0 84.2% 60.2%`  | `0 62.8% 30.6%`  | Error states              |
| Border      | `border-border`                              | `240 5.9% 90%`   | `240 3.7% 15.9%` | Dividers / Borders        |
| Card        | `bg-card text-card-foreground`               | `0 0% 100%`      | `240 10% 3.9%`   | Panels and floating cards |

### Semantic Status Colors

Use these exclusively for validation and status banners.

- **Success:** `bg-green-500`
- **Warning:** `bg-amber-500`
- **Info:** `bg-blue-500`
- **Error:** `bg-red-500`

---

## 2. Typography

**Default Font Family (Sans):** Inter, ui-sans-serif, system-ui, sans-serif.
Configure approved fonts using next/font where appropriate.
Projects may define fixed typography or supported configurable font combinations.
For configurable typography, use an approved font registry rather than arbitrary user-provided font URLs or CSS.
The typography scale below is the default reference and may be adapted to the approved design system.

### Scale

| Role        | Size | Line Height | Weight | Tracking |
| ----------- | ---- | ----------- | ------ | -------- |
| **display** | 48px | 1.1         | 800    | -0.02em  |
| **h1**      | 36px | 1.2         | 700    | -0.02em  |
| **h2**      | 30px | 1.25        | 600    | -0.01em  |
| **h3**      | 24px | 1.3         | 600    | -0.01em  |
| **h4**      | 20px | 1.4         | 500    | normal   |
| **body_lg** | 18px | 1.6         | 400    | normal   |
| **body**    | 16px | 1.6         | 400    | normal   |
| **body_sm** | 14px | 1.5         | 400    | normal   |
| **label**   | 14px | 1.5         | 500    | normal   |
| **caption** | 12px | 1.5         | 400    | normal   |

---

## 3. Spacing & Border Radius

Use Tailwind's default spacing scale.

| Token        | Value | Tailwind Class    |
| ------------ | ----- | ----------------- |
| **micro**    | 4px   | `gap-1` / `p-1`   |
| **base**     | 8px   | `gap-2` / `p-2`   |
| **standard** | 16px  | `gap-4` / `p-4`   |
| **section**  | 32px  | `gap-8` / `p-8`   |
| **macro**    | 64px  | `gap-16` / `p-16` |

### Component Defaults

| Element              | Radius | Tailwind Class |
| -------------------- | ------ | -------------- |
| Checkboxes, tooltips | 6px    | `rounded-sm`   |
| Inputs, buttons      | 8px    | `rounded-md`   |
| Cards, dialogs       | 12px   | `rounded-lg`   |
| Pills, avatars       | 9999px | `rounded-full` |

---

## 4. Layout & Global Alignment

Choose the layout according to the approved application type.

### Dashboard Layout

```text
┌──────────────┬─────────────────────────────┐
│              │ Header                      │
│   Sidebar    ├─────────────────────────────┤
│              │                             │
│              │ Main Content                │
│              │                             │
└──────────────┴─────────────────────────────┘
```

Use this layout for administrative and operational applications where appropriate.

### Public Website Layout

```text
┌────────────────────────────────────────────┐
│ Header / Navigation                        │
├────────────────────────────────────────────┤
│                                            │
│ Main Content                               │
│                                            │
│ Page Sections                              │
│                                            │
├────────────────────────────────────────────┤
│ Footer                                     │
└────────────────────────────────────────────┘
```

Use this layout for marketing websites, landing pages and other public-facing applications.

### Global Alignment Rule

Maintain consistent content alignment according to the approved design system.

Default container:

`max-w-7xl mx-auto w-full px-4 md:px-8`

Headers, content sections and footers should use consistent internal alignment where appropriate.

Full-width backgrounds, hero sections and other intentional full-width layouts are allowed when defined by the design system.

Do not force dashboard layouts into public websites.

Do not introduce a sidebar unless the product requires one.

### Global Alignment Rule

**CRITICAL:** The `<header>`, `<main>`, and `<footer>` must **all** share the exact same internal container width to prevent layout mismatch.

**Global Container Class:** `max-w-7xl mx-auto w-full px-4 md:px-8`

Do not let header content stretch to the edges of the screen while main content is boxed in the center. All left and right edges must perfectly align vertically.

---

## 5. Responsive & Mobile Rules

Design mobile-first. Mobile UI should not simply be a smaller desktop UI.

### Breakpoints

| Device  | Width      | Tailwind Prefix |
| ------- | ---------- | --------------- |
| Mobile  | `< 768px`  | (default)       |
| Tablet  | `≥ 768px`  | `md:`           |
| Desktop | `≥ 1024px` | `lg:`           |
| Wide    | `≥ 1280px` | `xl:`           |

### Mobile Transformations

Apply only the transformations relevant to the application.

**Dashboard applications:**

- Sidebar → Sheet / Mobile Navigation.
- Multi-column form → Single column.
- Large table → Scroll / List / Detail.
- Filter bar → Filter Sheet.

**Public websites:**

- Desktop navigation → Accessible mobile navigation.
- Multi-column sections → Responsive stacked sections.
- Card grids → Reduced columns or single column.
- Hero sections → Responsive text and media composition.
- Multi-column forms → Single column.
- Footer columns → Responsive stacked groups.

Preserve content hierarchy and usability across viewport sizes.

Minimum comfortable touch target: 44px.

---

## 6. Components

### Buttons

Use shadcn/ui Button.

- **sm:** `h-8` (32px)
- **default:** `h-9` (36px)
- **lg:** `h-10` (40px)
- **icon:** `h-9 w-9` (36px square)

### Inputs

Every input must support these states and have a visible focus ring:

- **Default**
- **Focus** (`ring-2 ring-ring`)
- **Disabled** (`opacity-50 cursor-not-allowed`)
- **Error** (`border-destructive`)

---

## 7. Motion & Elevation

Keep motion subtle and fast. Respect `prefers-reduced-motion`.

- **Micro:** `duration-150 ease-in-out` (Hover/focus transitions)
- **Macro:** `duration-200 ease-out` (Dialogs/popovers sliding in)

### Shadows & Elevation

Use shadows, borders and surface contrast according to the approved theme.
For dark themes, prefer subtle borders and surface differentiation where shadows provide insufficient contrast.
Respect reduced-motion preferences.
Do not introduce animations or decorative effects that reduce usability or materially affect performance.

---

## 8. Data States (Loading / Empty / Error)

Every data-driven page MUST account for:

- **Loading** → Use Skeletons (page level) or Spinners (inline actions)
- **Empty** → Icon + Description + Primary Action to create
- **Error** → Description of what failed + Recovery Action

---

## 9. AI Implementation Rule

Before implementing UI, the AI must:

1. Read this DESIGN.md.
2. Identify the approved application type and design configuration.
3. Check existing project components.
4. Check applicable design references.
5. Reuse approved UI primitives and semantic tokens.
6. Apply relevant responsive and mobile transformation rules.
7. Verify all supported themes and branding configurations.
8. Verify accessibility and interaction states.

Do not introduce unsupported themes, layouts, fonts or visual patterns.

Project-specific design decisions take precedence over default design examples.

If documentation and code disagree, identify the difference and resolve it; do not silently overwrite either.
