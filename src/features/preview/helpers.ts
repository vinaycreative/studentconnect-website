import { resolvePublicAssetProxySrc } from "../website/links.ts";

const PREVIEW_ASSET_PROXY_PATTERN =
  /^\/api\/preview-assets\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
 * Prefixes safe internal relative paths with `basePath` (e.g. `"/preview"`) so
 * preview navigation preserves preview context without falling back to published pages.
 */
export function prefixPreviewHref(href: string, basePath: string): string {
  if (!basePath) {
    return href;
  }
  const safeBase = basePath.endsWith("/") ? basePath.slice(0, -1) : basePath;
  if (!href.startsWith("/") || href.startsWith("//") || hasControlChars(href)) {
    return safeBase || "/";
  }
  if (href === "/") {
    return safeBase;
  }
  if (href.startsWith("/?")) {
    return `${safeBase}${href.slice(1)}`;
  }
  if (href === safeBase || href.startsWith(`${safeBase}/`) || href.startsWith(`${safeBase}?`)) {
    return href;
  }
  return `${safeBase}${href}`;
}

/**
 * Validates a temporary private draft preview asset URL (credential-free HTTPS
 * or future same-origin `/api/preview-assets/[uuid]`). Rejects `http:`, `javascript:`,
 * `data:`, and malformed URLs.
 */
export function validatePreviewAssetUrl(
  rawUrl: string | null | undefined
): string | null {
  if (typeof rawUrl !== "string") {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || hasControlChars(trimmed)) {
    return null;
  }
  if (PREVIEW_ASSET_PROXY_PATTERN.test(trimmed)) {
    return trimmed;
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
    return null;
  }
  return parsed.toString();
}

/**
 * Resolves an image source strictly according to rendering context:
 * - Public mode (`previewMode: false`): ONLY same-tenant `/api/website-assets/[uuid]`.
 * - Preview mode (`previewMode: true`): validated private preview asset URL.
 */
export function resolveDisplayAssetSrc(
  assetUrl: string | null | undefined,
  expectedSlug: string,
  previewMode = false
): { src: string } | null {
  if (previewMode) {
    const valid = validatePreviewAssetUrl(assetUrl);
    return valid ? { src: valid } : null;
  }
  const publicProxy = resolvePublicAssetProxySrc(assetUrl, expectedSlug);
  return publicProxy ? { src: publicProxy.src } : null;
}
