import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE_NAME } from "@/features/preview/auth";

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/preview", request.url), 303);
  response.cookies.set(PREVIEW_COOKIE_NAME, "", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    partitioned: true,
    path: "/preview",
    maxAge: 0,
  });
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
