import { assertServerRuntime } from "../../lib/env.ts";
import type { PreviewAuthResult } from "./types.ts";

/**
 * Authorizes an incoming `/preview/**` request on the server.
 *
 * Intentionally **fails closed** until the approved cross-app preview-session
 * cookie exchange endpoint (`POST /v1/public/website-previews/exchange`) is
 * implemented in `studentconnect-backend` (see `docs/features/web-fe-08-draft-preview.md`).
 *
 * Security invariants:
 * - Never reads bearer tokens, refresh tokens, or tenant IDs from URL query params.
 * - Never falls back to published website content.
 */
export async function authorizePreviewRequest(): Promise<PreviewAuthResult> {
  assertServerRuntime("src/features/preview/auth.ts");
  return { status: "unconfigured" };
}
