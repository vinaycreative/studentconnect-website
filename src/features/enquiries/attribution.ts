import type { EnquiryAttribution } from "./types.ts";

const SESSION_KEY = "sc_website_attribution_v1";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127) {
      return true;
    }
  }
  return false;
}

export function sanitizeLandingPath(raw: string | null | undefined): string | undefined {
  if (typeof raw !== "string" || !raw) {
    return undefined;
  }
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\") || hasControlChars(raw)) {
    return undefined;
  }
  const withoutQueryOrHash = raw.split(/[?#]/)[0] ?? "";
  if (!withoutQueryOrHash.startsWith("/") || withoutQueryOrHash.startsWith("//")) {
    return undefined;
  }
  try {
    const parsed = new URL(withoutQueryOrHash, "https://canonical.invalid");
    if (parsed.origin !== "https://canonical.invalid") {
      return undefined;
    }
    return parsed.pathname.slice(0, 1000);
  } catch {
    return undefined;
  }
}

export function sanitizeReferrerUrl(
  raw: string | null | undefined,
  currentOrigin?: string
): string | undefined {
  if (typeof raw !== "string" || !raw) {
    return undefined;
  }
  const trimmed = raw.trim();
  if (!trimmed || hasControlChars(trimmed)) {
    return undefined;
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return undefined;
  }
  if (
    (parsed.protocol !== "https:" && parsed.protocol !== "http:") ||
    parsed.username ||
    parsed.password
  ) {
    return undefined;
  }
  // Ignore same-origin internal navigation as external referrer.
  if (currentOrigin && parsed.origin === currentOrigin) {
    return undefined;
  }
  return `${parsed.origin}${parsed.pathname}`.slice(0, 1000);
}

function sanitizeUtmValue(raw: string | null | undefined): string | undefined {
  if (typeof raw !== "string") {
    return undefined;
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 200 || hasControlChars(trimmed)) {
    return undefined;
  }
  return trimmed;
}

/**
 * Extracts strictly supported, non-PII attribution fields from a browser visit.
 */
export function buildAttributionFromLocation(input: {
  pathname: string;
  search: string;
  referrer: string;
  origin: string;
}): EnquiryAttribution {
  const attribution: EnquiryAttribution = {};
  const landingPath = sanitizeLandingPath(input.pathname);
  if (landingPath) {
    attribution.landing_path = landingPath;
  }

  const referrer = sanitizeReferrerUrl(input.referrer, input.origin);
  if (referrer) {
    attribution.referrer = referrer;
  }

  const params = new URLSearchParams(input.search);
  for (const key of UTM_KEYS) {
    const value = sanitizeUtmValue(params.get(key));
    if (value) {
      attribution[key] = value;
    }
  }

  return attribution;
}

/**
 * Persists non-PII entry attribution for the current browser tab only (never PII).
 * Wrapped in try/catch so privacy-restricted browsers keep working smoothly.
 */
export function captureSessionAttribution(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) {
      return;
    }
    const captured = buildAttributionFromLocation({
      pathname: window.location.pathname,
      search: window.location.search,
      referrer: document.referrer,
      origin: window.location.origin,
    });
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(captured));
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
}

export function readSessionAttribution(): EnquiryAttribution | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) {
      return buildAttributionFromLocation({
        pathname: window.location.pathname,
        search: window.location.search,
        referrer: document.referrer,
        origin: window.location.origin,
      });
    }
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return undefined;
    }
    const clean: EnquiryAttribution = {};
    const landingPath = sanitizeLandingPath(
      typeof parsed.landing_path === "string" ? parsed.landing_path : undefined
    );
    if (landingPath) {
      clean.landing_path = landingPath;
    }
    const referrer = sanitizeReferrerUrl(
      typeof parsed.referrer === "string" ? parsed.referrer : undefined
    );
    if (referrer) {
      clean.referrer = referrer;
    }
    for (const key of UTM_KEYS) {
      const value = sanitizeUtmValue(
        typeof parsed[key] === "string" ? (parsed[key] as string) : undefined
      );
      if (value) {
        clean[key] = value;
      }
    }
    return Object.keys(clean).length > 0 ? clean : undefined;
  } catch {
    return undefined;
  }
}
