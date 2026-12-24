import { z } from "zod";
import type {
  PublicNavigationItem,
  PublicPageId,
  PublicSocialLink,
  PublicWebsiteConfig,
  SafeNavigationLink,
} from "./types.ts";

/**
 * Approved public route mapping matching backend navigable page identifiers.
 * Arbitrary URLs and institute IDs in paths are intentionally disallowed.
 */
export const PUBLIC_PAGE_ROUTES: Record<PublicPageId, string> = {
  home: "/",
  about: "/about",
  courses: "/courses",
  faculty: "/faculty",
  achievements: "/achievements",
  contact: "/contact",
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PUBLIC_ASSET_PATH_PATTERN =
  /^\/v1\/public\/websites\/([a-z0-9-]+)\/assets\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;
const SAFE_PHONE_PATTERN = /^\+?[0-9][0-9 ()-]{5,39}$/;
const EMAIL_SCHEMA = z.string().trim().max(320).email();

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127) {
      return true;
    }
  }
  return false;
}

export function isSupportedPublicPage(page: string): page is PublicPageId {
  return Object.prototype.hasOwnProperty.call(PUBLIC_PAGE_ROUTES, page);
}

export function getNavigationHref(page: string): string | null {
  if (!isSupportedPublicPage(page)) {
    return null;
  }
  return PUBLIC_PAGE_ROUTES[page];
}

/**
 * Filters published navigation to visible, supported, unique pages while
 * preserving backend-configured ordering and labels.
 */
export function getVisibleNavigation(
  items: readonly PublicNavigationItem[]
): SafeNavigationLink[] {
  const seen = new Set<PublicPageId>();
  const result: SafeNavigationLink[] = [];

  for (const item of items) {
    if (!item.visible || !isSupportedPublicPage(item.page)) {
      continue;
    }
    if (seen.has(item.page)) {
      continue;
    }
    const label = item.label.trim();
    if (!label || hasControlChars(label)) {
      continue;
    }
    seen.add(item.page);
    result.push({
      page: item.page,
      href: PUBLIC_PAGE_ROUTES[item.page],
      label,
    });
  }

  return result;
}

export function isValidAssetUuid(assetId: unknown): assetId is string {
  return typeof assetId === "string" && UUID_PATTERN.test(assetId);
}

/**
 * Validates a backend-returned controlled asset URL against the resolved
 * website's slug and maps it to the same-origin `no-store` asset proxy route.
 * Rejects external URLs, storage keys, signed URLs, and cross-tenant paths.
 */
export function resolvePublicAssetProxySrc(
  assetUrl: string | null | undefined,
  expectedSlug: string
): { assetId: string; src: string } | null {
  if (typeof assetUrl !== "string" || !assetUrl || hasControlChars(assetUrl)) {
    return null;
  }

  const match = PUBLIC_ASSET_PATH_PATTERN.exec(assetUrl);
  if (!match) {
    return null;
  }

  const [, pathSlug, assetId] = match;
  if (!pathSlug || !assetId || pathSlug !== expectedSlug) {
    return null;
  }

  return {
    assetId: assetId.toLowerCase(),
    src: `/api/website-assets/${assetId.toLowerCase()}`,
  };
}

export function buildTelHref(phone: string | null | undefined): string | null {
  if (typeof phone !== "string") {
    return null;
  }
  const trimmed = phone.trim();
  if (!trimmed || hasControlChars(trimmed) || !SAFE_PHONE_PATTERN.test(trimmed)) {
    return null;
  }
  const normalized = trimmed.replace(/[ ()-]/g, "");
  const digitCount = normalized.replace(/\D/g, "").length;
  if (digitCount < 6 || digitCount > 20) {
    return null;
  }
  return `tel:${normalized}`;
}

export function buildMailtoHref(email: string | null | undefined): string | null {
  if (typeof email !== "string") {
    return null;
  }
  const trimmed = email.trim();
  if (!trimmed || hasControlChars(trimmed)) {
    return null;
  }
  const parsed = EMAIL_SCHEMA.safeParse(trimmed);
  if (!parsed.success) {
    return null;
  }
  return `mailto:${parsed.data}`;
}

export function buildWhatsAppHref(
  number: string | null | undefined,
  message?: string | null
): string | null {
  if (typeof number !== "string") {
    return null;
  }
  const trimmed = number.trim();
  if (!trimmed || hasControlChars(trimmed) || !SAFE_PHONE_PATTERN.test(trimmed)) {
    return null;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return null;
  }
  const url = new URL(`https://wa.me/${digits}`);
  const safeMessage =
    typeof message === "string" ? message.trim().slice(0, 500) : "";
  if (safeMessage && !hasControlChars(safeMessage)) {
    url.searchParams.set("text", safeMessage);
  }
  return url.toString();
}

/**
 * Allows only credential-free HTTP(S) URLs for external social links.
 */
export function validateExternalHttpUrl(
  rawUrl: string | null | undefined
): string | null {
  if (typeof rawUrl !== "string") {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || hasControlChars(trimmed)) {
    return null;
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }
  if (parsed.username || parsed.password) {
    return null;
  }
  return parsed.toString();
}

export function getSafeSocialLinks(
  links: readonly PublicSocialLink[]
): PublicSocialLink[] {
  const safe: PublicSocialLink[] = [];
  for (const link of links) {
    const validUrl = validateExternalHttpUrl(link.url);
    if (validUrl) {
      safe.push({ platform: link.platform, url: validUrl });
    }
  }
  return safe;
}

export function formatPublicAddress(
  contact: PublicWebsiteConfig["contact"]
): string | null {
  const cityStatePostal = [contact.city, contact.state, contact.postal_code]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean)
    .join(", ");

  const lines = [
    typeof contact.address === "string" ? contact.address.trim() : "",
    cityStatePostal,
  ].filter(Boolean);

  return lines.length > 0 ? lines.join(", ") : null;
}

export function getEnquiryCtaHref(config: PublicWebsiteConfig): string | null {
  if (!config.header.show_enquiry_cta || !config.lead_generation.enabled) {
    return null;
  }
  return PUBLIC_PAGE_ROUTES.contact;
}
