import { z } from "zod";
import { NextResponse, type NextRequest } from "next/server";
import { backendRequest } from "@/lib/http";
import { PREVIEW_COOKIE_NAME } from "@/features/preview/auth";

const ticketSchema = z.string().min(32).max(512).regex(/^[A-Za-z0-9._~-]+$/);
const exchangeSchema = z.object({
  preview_credential: z.string().regex(/^[A-Za-z0-9_-]{40,80}$/),
  expires_in_seconds: z.number().int().positive().max(600),
  preview_origin: z.string().url(),
  cookie: z.object({
    http_only: z.literal(true),
    secure: z.boolean(),
    same_site: z.literal("none"),
    partitioned: z.literal(true),
    path: z.literal("/preview"),
    domain: z.null(),
    max_age_seconds: z.number().int().positive().max(600),
  }),
});

function previewRedirect(request: NextRequest, clearSession = false) {
  const response = NextResponse.redirect(new URL("/preview", request.url), 303);
  if (clearSession) {
    response.cookies.set(PREVIEW_COOKIE_NAME, "", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      partitioned: true,
      path: "/preview",
      maxAge: 0,
    });
  }
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

/** Exchanges the CRM's one-time ticket server-to-server and strips it from the URL. */
export async function GET(request: NextRequest) {
  const tickets = request.nextUrl.searchParams.getAll("ticket");
  if (tickets.length !== 1 || !ticketSchema.safeParse(tickets[0]).success) {
    return previewRedirect(request, true);
  }

  try {
    const result = await backendRequest("/v1/public/website-previews/exchange", {
      method: "POST",
      body: { ticket: tickets[0] },
      schema: exchangeSchema,
    });
    const response = previewRedirect(request);
    response.cookies.set(PREVIEW_COOKIE_NAME, result.preview_credential, {
      httpOnly: true,
      // Chromium treats localhost as a secure context; Secure is required by Partitioned.
      secure: result.cookie.secure || ["localhost", "127.0.0.1"].includes(request.nextUrl.hostname),
      sameSite: "none",
      partitioned: true,
      path: "/preview",
      maxAge: Math.min(result.expires_in_seconds, result.cookie.max_age_seconds),
    });
    return response;
  } catch {
    return previewRedirect(request, true);
  }
}
