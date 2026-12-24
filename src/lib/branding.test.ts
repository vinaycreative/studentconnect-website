import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildBrandStyle,
  DEFAULT_APPEARANCE,
  getAccessibleForeground,
  getContrastRatio,
  resolveAppearance,
  resolveFocusRingColor,
} from "./branding.ts";

describe("branding contrast helpers", () => {
  it("computes standard WCAG contrast ratio for black and white", () => {
    assert.equal(getContrastRatio("#000000", "#ffffff"), 21);
    assert.equal(getContrastRatio("#ffffff", "#ffffff"), 1);
  });

  it("picks white text for dark primary and dark ink for light secondary", () => {
    assert.equal(getAccessibleForeground("#1f4b99"), "#ffffff");
    assert.equal(getAccessibleForeground("#f0a23b"), "#111827");
    assert.equal(getAccessibleForeground("#f8fafc"), "#111827");
  });

  it("falls back to dark ring color when primary color is too light for white surfaces", () => {
    assert.equal(resolveFocusRingColor("#1f4b99"), "#1f4b99");
    assert.equal(resolveFocusRingColor("#fef08a"), "#111827");
  });
});

describe("resolveAppearance & buildBrandStyle", () => {
  it("returns safe defaults for null or invalid values without throwing", () => {
    assert.deepEqual(resolveAppearance(null), DEFAULT_APPEARANCE);
    assert.deepEqual(
      resolveAppearance({
        primary_color: "red; background:url(javascript:1)",
        secondary_color: "#12345",
        font: "comic-sans",
        option: "neon",
      }),
      DEFAULT_APPEARANCE
    );
  });

  it("preserves valid fields while replacing invalid ones", () => {
    const resolved = resolveAppearance({
      primary_color: "#0F766E",
      secondary_color: "invalid",
      font: "classic-serif",
      option: "warm",
    });

    assert.deepEqual(resolved, {
      primary_color: "#0f766e",
      secondary_color: DEFAULT_APPEARANCE.secondary_color,
      font: "classic-serif",
      option: "warm",
    });
  });

  it("generates validated semantic CSS custom properties", () => {
    const { appearance, style } = buildBrandStyle({
      primary_color: "#facc15",
      secondary_color: "#0f172a",
      font: "geometric-sans",
      option: "bold",
    });

    assert.equal(appearance.font, "geometric-sans");
    assert.equal(style["--brand-primary"], "#facc15");
    assert.equal(style["--brand-primary-foreground"], "#111827");
    assert.equal(style["--brand-secondary"], "#0f172a");
    assert.equal(style["--brand-secondary-foreground"], "#ffffff");
    assert.equal(style["--brand-ring"], "#111827");
  });
});
