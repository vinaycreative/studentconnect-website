import { Inter, Lora, Plus_Jakarta_Sans } from "next/font/google";
import type { SupportedFont } from "./branding";

/**
 * Approved font registry matching backend appearance.font values.
 * Only the default font (`modern-sans` / Inter) preloads globally;
 * secondary fonts use `preload: false` so visitors only download the
 * font family actually matched on the rendered page.
 */
export const interFont = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

export const loraFont = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const plusJakartaSansFont = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export interface FontMeta {
  id: SupportedFont;
  label: string;
  description: string;
  className: string;
}

export const FONT_REGISTRY: Record<SupportedFont, FontMeta> = {
  "modern-sans": {
    id: "modern-sans",
    label: "Modern Sans",
    description: "Inter for headings and body — clean, neutral, and highly legible.",
    className: interFont.variable,
  },
  "classic-serif": {
    id: "classic-serif",
    label: "Classic Serif",
    description: "Lora for display headings paired with Inter for body copy.",
    className: `${loraFont.variable} ${interFont.variable}`,
  },
  "geometric-sans": {
    id: "geometric-sans",
    label: "Geometric Sans",
    description: "Plus Jakarta Sans for headings and body — crisp and contemporary.",
    className: plusJakartaSansFont.variable,
  },
};

export function getFontClassName(font: SupportedFont): string {
  return FONT_REGISTRY[font].className;
}
