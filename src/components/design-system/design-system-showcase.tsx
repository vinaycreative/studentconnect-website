"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Info, Sparkles, TriangleAlert } from "lucide-react";
import {
  buildBrandStyle,
  getAccessibleForeground,
  getContrastRatio,
  type WebsiteAppearance,
} from "@/lib/branding";
import { FONT_REGISTRY } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { Container } from "@/components/common/container";
import {
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/common/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MobileNavDrawer } from "@/components/ui/mobile-nav-drawer";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

interface BrandFixture {
  id: string;
  label: string;
  note: string;
  appearance: WebsiteAppearance;
}

/** Development-only sample fixtures matching backend appearance schema. */
const BRAND_FIXTURES: BrandFixture[] = [
  {
    id: "default-modern",
    label: "Default Modern",
    note: "Blue primary, amber secondary, modern-sans, clean",
    appearance: {
      primary_color: "#1f4b99",
      secondary_color: "#f0a23b",
      font: "modern-sans",
      option: "clean",
    },
  },
  {
    id: "classic-warm",
    label: "Heritage Warm",
    note: "Deep forest primary, soft gold secondary, classic-serif, warm",
    appearance: {
      primary_color: "#14532d",
      secondary_color: "#eab308",
      font: "classic-serif",
      option: "warm",
    },
  },
  {
    id: "geometric-bold",
    label: "Contemporary Bold",
    note: "Teal primary, coral secondary, geometric-sans, bold",
    appearance: {
      primary_color: "#0f766e",
      secondary_color: "#f97316",
      font: "geometric-sans",
      option: "bold",
    },
  },
  {
    id: "light-contrast-test",
    label: "Light Brand Stress Test",
    note: "Verifies automatic dark foreground & ring contrast fallback",
    appearance: {
      primary_color: "#facc15",
      secondary_color: "#e2e8f0",
      font: "modern-sans",
      option: "clean",
    },
  },
];

const colorTokens = [
  { name: "Primary", bgClass: "bg-primary", fgClass: "text-primary-foreground", role: "Main CTAs & active highlights" },
  { name: "Secondary", bgClass: "bg-secondary", fgClass: "text-secondary-foreground", role: "Secondary actions & accents" },
  { name: "Background", bgClass: "bg-background border border-border", fgClass: "text-foreground", role: "Page canvas" },
  { name: "Muted", bgClass: "bg-muted border border-border", fgClass: "text-muted-foreground", role: "Subtle sections & skeletons" },
  { name: "Surface Tinted", bgClass: "bg-surface-tinted border border-border", fgClass: "text-foreground", role: "Option-tinted section surface" },
  { name: "Success", bgClass: "bg-success", fgClass: "text-success-foreground", role: "Confirmation & availability" },
  { name: "Warning", bgClass: "bg-warning", fgClass: "text-warning-foreground", role: "Caution & pending notices" },
  { name: "Destructive", bgClass: "bg-destructive", fgClass: "text-destructive-foreground", role: "Validation & error states" },
];

export function DesignSystemShowcase() {
  const [selectedId, setSelectedId] = useState<string>(BRAND_FIXTURES[0].id);
  const [agreeDemo, setAgreeDemo] = useState<boolean>(false);

  const fixture =
    BRAND_FIXTURES.find((item) => item.id === selectedId) ?? BRAND_FIXTURES[0];
  const { appearance, style } = buildBrandStyle(fixture.appearance);
  const fontMeta = FONT_REGISTRY[appearance.font];
  const primaryFg = getAccessibleForeground(appearance.primary_color);
  const secondaryFg = getAccessibleForeground(appearance.secondary_color);
  const primaryContrast = getContrastRatio(appearance.primary_color, primaryFg);
  const secondaryContrast = getContrastRatio(
    appearance.secondary_color,
    secondaryFg
  );

  return (
    <div
      style={style}
      data-appearance={appearance.option}
      data-font={appearance.font}
      className={cn(fontMeta.className, "min-h-screen bg-background text-foreground")}
    >
      {/* Showcase-only toolbar (not a production header) */}
      <div className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <Container className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="warning">Dev-Only Showcase</Badge>
              <span className="text-xs text-muted-foreground">
                Disabled (404) in production builds
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              StudentConnect Website Design System
            </h1>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Sample branding fixtures"
          >
            {BRAND_FIXTURES.map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={item.id === selectedId ? "default" : "outline"}
                onClick={() => setSelectedId(item.id)}
                aria-pressed={item.id === selectedId}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </Container>
      </div>

      <main>
        {/* Active Fixture Summary */}
        <Section tone="tinted" spacing="compact">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Active Development Fixture
              </p>
              <h2 className="text-2xl font-[var(--heading-weight)] tracking-tight">
                {fixture.label}
              </h2>
              <p className="text-sm text-muted-foreground">{fixture.note}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="outline">font: {appearance.font}</Badge>
              <Badge variant="outline">option: {appearance.option}</Badge>
              <Badge variant="success">
                Primary contrast: {primaryContrast}:1
              </Badge>
              <Badge variant="info">
                Secondary contrast: {secondaryContrast}:1
              </Badge>
            </div>
          </div>
        </Section>

        {/* Semantic Color Palette */}
        <Section>
          <SectionHeading
            eyebrow="Tokens"
            title="Semantic Color Palette"
            description="Configured brand colors populate primary, secondary, and focus-ring tokens via validated CSS variables with automatic WCAG foreground selection. Status tokens remain fixed across institutes."
          />
          <ResponsiveGrid columns={4} className="mt-8">
            {colorTokens.map((token) => (
              <Card key={token.name} className="overflow-hidden">
                <div
                  className={cn(
                    "flex h-20 items-end justify-between p-4 text-sm font-semibold",
                    token.bgClass,
                    token.fgClass
                  )}
                >
                  <span>{token.name}</span>
                </div>
                <CardContent className="p-4 pt-3">
                  <p className="text-xs text-muted-foreground">{token.role}</p>
                </CardContent>
              </Card>
            ))}
          </ResponsiveGrid>
        </Section>

        <Separator />

        {/* Typography Scale */}
        <Section tone="muted">
          <SectionHeading
            eyebrow="Typography"
            title={`Typography Scale — ${fontMeta.label}`}
            description={fontMeta.description}
          />
          <Card className="mt-8">
            <CardContent className="divide-y divide-border p-6">
              <div className="space-y-1 pb-5">
                <p className="text-xs font-medium text-muted-foreground">
                  Display (text-4xl / md:text-5xl · display font)
                </p>
                <p className="font-display text-4xl leading-tight font-[var(--heading-weight)] tracking-tight md:text-5xl">
                  Quality education, clear outcomes
                </p>
              </div>
              <div className="space-y-1 py-5">
                <p className="text-xs font-medium text-muted-foreground">
                  H1 (text-3xl / md:text-4xl)
                </p>
                <h2 className="text-3xl leading-tight font-[var(--heading-weight)] tracking-tight md:text-4xl">
                  Structured courses for every goal
                </h2>
              </div>
              <div className="space-y-1 py-5">
                <p className="text-xs font-medium text-muted-foreground">
                  H2 (text-2xl / md:text-3xl)
                </p>
                <h3 className="text-2xl leading-snug font-semibold tracking-tight md:text-3xl">
                  Experienced faculty and mentoring
                </h3>
              </div>
              <div className="space-y-1 py-5">
                <p className="text-xs font-medium text-muted-foreground">
                  Body Large (text-lg)
                </p>
                <p className="text-lg leading-relaxed text-muted-foreground">
                  Responsive typography keeps reading comfortable on mobile,
                  tablet, and desktop without crowding content.
                </p>
              </div>
              <div className="space-y-1 py-5">
                <p className="text-xs font-medium text-muted-foreground">
                  Body (text-base) & Small (text-sm)
                </p>
                <p className="text-base leading-relaxed">
                  Regular body copy uses the active body font stack with generous
                  line height for readability across long course descriptions.
                </p>
                <p className="pt-1 text-sm text-muted-foreground">
                  Supporting text and helper descriptions use muted foreground
                  contrast.
                </p>
              </div>
              <div className="space-y-1 pt-5">
                <p className="text-xs font-medium text-muted-foreground">
                  Label & Caption
                </p>
                <p className="text-sm font-medium">Form Field Label</p>
                <p className="text-xs text-muted-foreground">
                  Caption text for metadata, helper hints, and timestamps.
                </p>
              </div>
            </CardContent>
          </Card>
        </Section>

        {/* Buttons, Badges & Status */}
        <Section>
          <SectionHeading
            eyebrow="Actions & Status"
            title="Buttons, Badges & Interaction States"
            description="All interactive controls expose visible focus rings, disabled styling, loading feedback, and comfortable touch targets."
          />
          <div className="mt-8 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Button Variants & Sizes</CardTitle>
                <CardDescription>
                  Tab through controls to verify focus-visible ring contrast on
                  the current brand preset.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <Button>Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="destructive">Destructive</Button>
                  <Button variant="link">Link Action</Button>
                </div>
                <Separator />
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm">Small</Button>
                  <Button size="default">Default</Button>
                  <Button size="lg">Large CTA</Button>
                  <Button size="icon" aria-label="Highlight action">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button disabled>Disabled</Button>
                  <Button loading>Submitting</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Badges & Semantic Status</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-2.5">
                <Badge>Primary</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="muted">Muted</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Success
                </Badge>
                <Badge variant="warning">
                  <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  Warning
                </Badge>
                <Badge variant="destructive">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Error
                </Badge>
                <Badge variant="info">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  Info
                </Badge>
              </CardContent>
            </Card>
          </div>
        </Section>

        {/* Form Primitives */}
        <Section tone="muted">
          <SectionHeading
            eyebrow="Forms"
            title="Accessible Form Primitives"
            description="Native accessible controls styled with semantic tokens supporting default, focus, disabled, and validation error states."
          />
          <Card className="mt-8">
            <CardContent className="grid gap-6 p-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ds-name" required>
                  Full Name
                </Label>
                <Input id="ds-name" placeholder="Enter student name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ds-course">Select Option</Label>
                <Select id="ds-course" defaultValue="">
                  <option value="" disabled>
                    Choose an option
                  </option>
                  <option value="sample-a">Sample Option A</option>
                  <option value="sample-b">Sample Option B</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ds-error" required>
                  Validation Error State
                </Label>
                <Input
                  id="ds-error"
                  defaultValue="invalid-value"
                  aria-invalid="true"
                  aria-describedby="ds-error-hint"
                />
                <p id="ds-error-hint" className="text-xs text-destructive">
                  Please enter a valid 10-digit mobile number.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ds-disabled">Disabled Field</Label>
                <Input
                  id="ds-disabled"
                  value="Read-only sample value"
                  disabled
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="ds-message">Message</Label>
                <Textarea
                  id="ds-message"
                  placeholder="Optional message or question..."
                />
              </div>
              <div className="flex items-start gap-3 md:col-span-2">
                <Checkbox
                  id="ds-consent"
                  checked={agreeDemo}
                  onChange={(event) => setAgreeDemo(event.target.checked)}
                />
                <label
                  htmlFor="ds-consent"
                  className="cursor-pointer text-sm leading-relaxed text-muted-foreground"
                >
                  Accessible checkbox label paired with a comfortable click
                  area (checked: {agreeDemo ? "yes" : "no"}).
                </label>
              </div>
            </CardContent>
          </Card>
        </Section>

        {/* Layout, Cards, Skeleton & Mobile Nav Primitive */}
        <Section>
          <SectionHeading
            eyebrow="Layout & Loading"
            title="Responsive Cards, Skeletons & Mobile Navigation Primitive"
            description="Single-column on mobile, scaling cleanly to multi-column grids on tablet and desktop with zero horizontal overflow."
          />
          <ResponsiveGrid columns={3} className="mt-8">
            <Card>
              <CardHeader>
                <Badge variant="outline">Layout Primitive</Badge>
                <CardTitle>Container & Section</CardTitle>
                <CardDescription>
                  Shared max-w-7xl container alignment across future header,
                  sections, and footer.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Horizontal padding scales smoothly (`px-4 sm:px-6 md:px-8`).
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm">
                  Sample Action
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <Badge variant="muted">Loading State</Badge>
                <CardTitle>Skeleton Placeholder</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="pt-2">
                  <Skeleton className="h-9 w-28" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Badge variant="info">Accessibility</Badge>
                <CardTitle>Mobile Nav Drawer</CardTitle>
                <CardDescription>
                  Focus-trapped drawer primitive built on Base UI Dialog with
                  Escape close and reduced-motion support.
                </CardDescription>
              </CardHeader>
              <CardFooter className="justify-between">
                <span className="text-xs text-muted-foreground">
                  44×44 touch target
                </span>
                <MobileNavDrawer
                  title="Sample Navigation"
                  triggerLabel="Preview mobile navigation drawer"
                >
                  <ul className="space-y-2 text-sm">
                    {["Item One", "Item Two", "Item Three", "Item Four"].map(
                      (item) => (
                        <li key={item}>
                          <div className="rounded-[var(--radius-control)] px-3 py-2.5 hover:bg-muted">
                            {item}
                          </div>
                        </li>
                      )
                    )}
                  </ul>
                </MobileNavDrawer>
              </CardFooter>
            </Card>
          </ResponsiveGrid>
        </Section>

        {/* Full-width Primary Section Contrast Preview */}
        <Section tone="primary" spacing="compact">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <h2 className="text-xl font-[var(--heading-weight)] tracking-tight md:text-2xl">
                Full-width primary surface contrast check
              </h2>
              <p className="text-sm opacity-90">
                Foreground ink adjusts automatically based on WCAG relative
                luminance ({primaryFg}).
              </p>
            </div>
            <Button variant="secondary" size="lg">
              Secondary Contrast CTA
            </Button>
          </div>
        </Section>
      </main>
    </div>
  );
}
