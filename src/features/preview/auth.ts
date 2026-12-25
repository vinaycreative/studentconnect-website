import { cookies } from "next/headers";
import { assertServerRuntime } from "../../lib/env.ts";
import type { PreviewAuthResult } from "./types.ts";

export const PREVIEW_COOKIE_NAME = "sc_website_preview";

/** Reads the short-lived preview credential only in the server runtime. */
export async function authorizePreviewRequest(): Promise<PreviewAuthResult> {
  assertServerRuntime("src/features/preview/auth.ts");
  const value = (await cookies()).get(PREVIEW_COOKIE_NAME)?.value;
  if (!value || !/^[A-Za-z0-9_-]{40,80}$/.test(value)) {
    return { status: "unauthorized" };
  }
  return { status: "authorized", previewCredential: value };
}
