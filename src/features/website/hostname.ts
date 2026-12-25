import { isIP } from "node:net";
import { domainToASCII } from "node:url";

const MAX_RAW_HOST_LENGTH = 300;
const MAX_HOSTNAME_LENGTH = 253;
const MAX_LABEL_LENGTH = 63;
const LABEL_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
const WEBSITE_SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$/;
const RESERVED_WEBSITE_SLUGS = new Set(["www", "api", "crm", "student", "admin", "app", "auth", "mail", "support", "web", "status", "staging", "dev", "assets", "cdn", "preview"]);
const FORBIDDEN_HOST_CHARS = /[\s/@?#:*\\,]/;
const PORT_PATTERN = /^[1-9]\d{0,4}$/;

function allowsLocalhostWebsiteHosts(): boolean {
  return process.env.NODE_ENV === "development" && process.env.WEBSITE_BASE_DOMAIN?.trim().toLowerCase().replace(/\.$/, "") === "localhost";
}

export interface NormalizedRequestHost {
  hostname: string;
  port: string | null;
}

function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127) {
      return true;
    }
  }
  return false;
}

/**
 * Validates and normalizes a bare DNS hostname (no scheme, path, or port).
 * Mirrors studentconnect-backend hostname hygiene while keeping the backend
 * authoritative for tenant existence, domain verification, and entitlements.
 */
export function normalizeHostnameValue(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw || raw.length > MAX_HOSTNAME_LENGTH + 1) {
    return null;
  }

  if (raw.trim() !== raw || hasControlChars(raw) || raw.includes("://")) {
    return null;
  }

  if (FORBIDDEN_HOST_CHARS.test(raw)) {
    return null;
  }

  const withoutTrailingDot = raw.endsWith(".") ? raw.slice(0, -1) : raw;
  if (!withoutTrailingDot || withoutTrailingDot.endsWith(".")) {
    return null;
  }

  const ascii = domainToASCII(withoutTrailingDot.toLowerCase());
  if (!ascii || ascii.length > MAX_HOSTNAME_LENGTH) {
    return null;
  }

  if (isIP(ascii) !== 0 || !ascii.includes(".")) {
    return null;
  }

  // Local tenant hosts are accepted only for one valid institute label under
  // the explicitly configured development base domain. Bare localhost never
  // resolves to a tenant.
  if (ascii.endsWith(".localhost")) {
    const labels = ascii.split(".");
    if (!allowsLocalhostWebsiteHosts() || labels.length !== 2 || !WEBSITE_SLUG_PATTERN.test(labels[0]!) || RESERVED_WEBSITE_SLUGS.has(labels[0]!)) {
      return null;
    }
    return ascii;
  }
  if (ascii === "localhost") {
    return null;
  }

  const labels = ascii.split(".");
  if (
    labels.some(
      (label) =>
        !label ||
        label.length > MAX_LABEL_LENGTH ||
        !LABEL_PATTERN.test(label)
    )
  ) {
    return null;
  }

  return ascii;
}

export function isValidNormalizedHostname(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }
  const normalized = normalizeHostnameValue(value);
  return normalized !== null && normalized === value;
}

/**
 * Parses and normalizes an incoming HTTP `Host` header value, safely handling
 * an optional numeric port (e.g. `northside.studentconnect.com:3000` in local dev).
 * Rejects malformed ports, IP literals, multiple comma-separated hosts,
 * schemes, paths, whitespace, and control characters.
 */
export function normalizeRequestHostname(
  rawHost: string | null | undefined
): NormalizedRequestHost | null {
  if (typeof rawHost !== "string" || !rawHost || rawHost.length > MAX_RAW_HOST_LENGTH) {
    return null;
  }

  if (rawHost.trim() !== rawHost || hasControlChars(rawHost) || rawHost.includes("://")) {
    return null;
  }

  // Reject bracketed IPv6 literals and comma-separated multi-host values immediately.
  if (rawHost.includes("[") || rawHost.includes("]") || rawHost.includes(",")) {
    return null;
  }

  let hostPart = rawHost;
  let port: string | null = null;

  const firstColon = rawHost.indexOf(":");
  if (firstColon !== -1) {
    if (rawHost.indexOf(":", firstColon + 1) !== -1) {
      return null;
    }

    hostPart = rawHost.slice(0, firstColon);
    const rawPort = rawHost.slice(firstColon + 1);
    if (!PORT_PATTERN.test(rawPort)) {
      return null;
    }

    const numericPort = Number(rawPort);
    if (!Number.isInteger(numericPort) || numericPort < 1 || numericPort > 65_535) {
      return null;
    }
    port = rawPort;
  }

  const hostname = normalizeHostnameValue(hostPart);
  if (!hostname) {
    return null;
  }

  return { hostname, port };
}

/**
 * Reads the requested host strictly from the trusted HTTP `Host` header.
 * Never consults `X-Forwarded-Host`, `X-Original-Host`, or visitor-supplied overrides.
 */
export function readTrustedRequestHost(headerSource: {
  get(name: string): string | null;
}): NormalizedRequestHost | null {
  return normalizeRequestHostname(headerSource.get("host"));
}

/**
 * Sanitizes a request pathname before constructing a canonical redirect URL.
 * Rejects protocol-relative paths (`//evil.example`), backslashes, and control chars.
 */
export function normalizeRedirectPath(rawPath: string | null | undefined): string {
  if (typeof rawPath !== "string" || !rawPath) {
    return "/";
  }

  if (!rawPath.startsWith("/") || rawPath.startsWith("//")) {
    return "/";
  }

  if (rawPath.includes("\\") || hasControlChars(rawPath)) {
    return "/";
  }

  try {
    const sentinel = "https://canonical.invalid";
    const parsed = new URL(rawPath, sentinel);
    if (parsed.origin !== sentinel || !parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) {
      return "/";
    }
    return parsed.pathname;
  } catch {
    return "/";
  }
}

export type RouteSearchParams = Record<string, string | string[] | undefined>;

export interface BuildCanonicalRedirectInput {
  requestedHostname: string;
  primaryHostname: string;
  redirectRequired: boolean;
  pathname: string;
  searchParams?: RouteSearchParams;
  /** Defaults to true everywhere except explicit `development` or `test` runtimes. */
  isProduction?: boolean;
  /** Optional validated port preserved only when `isProduction` is false. */
  devPort?: string | null;
}

/**
 * Builds a validated absolute canonical redirect URL strictly from the backend's
 * trusted `primary_hostname`. Returns `null` when no redirect should occur
 * (including loop prevention when `primaryHostname === requestedHostname`).
 */
export function buildCanonicalRedirectUrl(
  input: BuildCanonicalRedirectInput
): string | null {
  if (!input.redirectRequired) {
    return null;
  }

  if (
    !isValidNormalizedHostname(input.requestedHostname) ||
    !isValidNormalizedHostname(input.primaryHostname)
  ) {
    return null;
  }

  // Hard redirect-loop guard.
  if (input.primaryHostname === input.requestedHostname) {
    return null;
  }

  const isProduction =
    input.isProduction ??
    (process.env.NODE_ENV !== "development" && process.env.NODE_ENV !== "test");

  const protocol = isProduction ? "https:" : "http:";
  const validDevPort =
    !isProduction &&
    typeof input.devPort === "string" &&
    PORT_PATTERN.test(input.devPort) &&
    Number(input.devPort) <= 65_535
      ? `:${input.devPort}`
      : "";

  const origin = `${protocol}//${input.primaryHostname}${validDevPort}`;
  const safePath = normalizeRedirectPath(input.pathname);

  let target: URL;
  try {
    target = new URL(safePath, origin);
  } catch {
    return null;
  }

  if (input.searchParams) {
    for (const [key, value] of Object.entries(input.searchParams)) {
      if (!key || hasControlChars(key) || value === undefined) {
        continue;
      }

      if (Array.isArray(value)) {
        for (const item of value) {
          if (typeof item === "string" && !hasControlChars(item)) {
            target.searchParams.append(key, item);
          }
        }
      } else if (typeof value === "string" && !hasControlChars(value)) {
        target.searchParams.append(key, value);
      }
    }
  }

  // Final destination integrity assertion against origin/protocol/host confusion.
  if (
    target.origin !== origin ||
    target.protocol !== protocol ||
    target.hostname !== input.primaryHostname
  ) {
    return null;
  }

  return target.toString();
}
