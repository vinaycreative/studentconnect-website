import type { CSSProperties } from "react";
import { z } from "zod";

/**
 * Exact backend-supported appearance identifiers from
 * studentconnect-backend/src/modules/websites/website-configuration.schema.ts.
 * Do not add unsupported branding fields here.
 */
export const SUPPORTED_FONTS = [
  "modern-sans",
  "classic-serif",
  "geometric-sans",
] as const;

export type SupportedFont = (typeof SUPPORTED_FONTS)[number];

export const SUPPORTED_APPEARANCE_OPTIONS = ["clean", "warm", "bold"] as const;

export type AppearanceOption = (typeof SUPPORTED_APPEARANCE_OPTIONS)[number];

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a 6-digit hex value");

export const appearanceSchema = z.object({
  primary_color: hexColorSchema,
  secondary_color: hexColorSchema,
  font: z.enum(SUPPORTED_FONTS),
  option: z.enum(SUPPORTED_APPEARANCE_OPTIONS),
});

export type WebsiteAppearance = z.infer<typeof appearanceSchema>;

export const DEFAULT_APPEARANCE: WebsiteAppearance = {
  primary_color: "#1f4b99",
  secondary_color: "#f0a23b",
  font: "modern-sans",
  option: "clean",
};

const DARK_INK = "#111827";
const LIGHT_INK = "#ffffff";
const MIN_RING_CONTRAST_ON_WHITE = 3.0;

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "");
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return [r, g, b];
}

function channelToLinear(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** WCAG 2.1 relative luminance for a 6-digit hex color. */
export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

/** WCAG 2.1 contrast ratio between two 6-digit hex colors (range 1..21). */
export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Picks dark or light ink with the highest WCAG contrast ratio against backgroundHex.
 */
export function getAccessibleForeground(backgroundHex: string): string {
  const whiteContrast = getContrastRatio(backgroundHex, LIGHT_INK);
  const darkContrast = getContrastRatio(backgroundHex, DARK_INK);
  return darkContrast >= whiteContrast ? DARK_INK : LIGHT_INK;
}

/**
 * Ensures focus rings stay visible on white surfaces even for very light institute colors.
 */
export function resolveFocusRingColor(primaryHex: string): string {
  return getContrastRatio(primaryHex, "#ffffff") >= MIN_RING_CONTRAST_ON_WHITE
    ? primaryHex
    : DARK_INK;
}

/**
 * Validates partial/untrusted appearance input field-by-field and falls back safely.
 * Never throws or injects arbitrary CSS.
 */
export function resolveAppearance(input?: Partial<Record<keyof WebsiteAppearance, unknown>> | null): WebsiteAppearance {
  if (!input || typeof input !== "object") {
    return DEFAULT_APPEARANCE;
  }

  const primary = hexColorSchema.safeParse(input.primary_color);
  const secondary = hexColorSchema.safeParse(input.secondary_color);
  const font = z.enum(SUPPORTED_FONTS).safeParse(input.font);
  const option = z.enum(SUPPORTED_APPEARANCE_OPTIONS).safeParse(input.option);

  return {
    primary_color: primary.success ? primary.data.toLowerCase() : DEFAULT_APPEARANCE.primary_color,
    secondary_color: secondary.success ? secondary.data.toLowerCase() : DEFAULT_APPEARANCE.secondary_color,
    font: font.success ? font.data : DEFAULT_APPEARANCE.font,
    option: option.success ? option.data : DEFAULT_APPEARANCE.option,
  };
}

export interface BrandStyleVariables extends CSSProperties {
  "--brand-primary": string;
  "--brand-primary-foreground": string;
  "--brand-secondary": string;
  "--brand-secondary-foreground": string;
  "--brand-ring": string;
}

export function buildBrandStyle(
  input?: Partial<Record<keyof WebsiteAppearance, unknown>> | null
): { appearance: WebsiteAppearance; style: BrandStyleVariables } {
  const appearance = resolveAppearance(input);
  return {
    appearance,
    style: {
      "--brand-primary": appearance.primary_color,
      "--brand-primary-foreground": getAccessibleForeground(appearance.primary_color),
      "--brand-secondary": appearance.secondary_color,
      "--brand-secondary-foreground": getAccessibleForeground(appearance.secondary_color),
      "--brand-ring": resolveFocusRingColor(appearance.primary_color),
    },
  };
}
