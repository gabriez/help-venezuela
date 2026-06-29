/**
 * Next.js 16 Proxy (formerly Middleware).
 *
 * Applies rate limiting to API routes and critical paths.
 *
 * Design:
 * - Mutation endpoints (POST / PUT / DELETE on /api/*) are rate-limited
 *   at 30 requests / 60 s per IP.
 * - Auth endpoints are limited at 5 requests / 60 s per IP.
 * - Everything else passes through.
 *
 * The rate limiter is module-scoped (singleton) so it persists across
 * invocations within the same edge/server instance.
 */

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { authLimiter, mutationLimiter } from "@/lib/rate-limiter";

// Start the cleanup timer once at module init
mutationLimiter.start();
authLimiter.start();

// ─── Helpers ──────────────────────────────────────────────────────────

function getClientIp(request: NextRequest): string {
  // Vercel/Netlify forward the real IP in x-forwarded-for
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0];
  if (ip) return ip;
  return "127.0.0.1";
}

function isMutation(pathname: string, method: string): boolean {
  return (
    pathname.startsWith("/api/") &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(method)
  );
}

function isAuthPath(pathname: string): boolean {
  return pathname.startsWith("/admin/login");
}

// ─── Proxy handler ────────────────────────────────────────────────────

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = getClientIp(request);

  // ── Auth endpoints — tight limit ──────────────────────────────────
  if (isAuthPath(pathname)) {
    const result = authLimiter.check(ip);
    if (!result.allowed) {
      return new NextResponse(
        JSON.stringify({
          error: "Too many attempts. Try again later.",
          retryAfterMs: result.resetMs,
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(Math.ceil(result.resetMs / 1000)),
            "X-RateLimit-Remaining": "0",
          },
        },
      );
    }
    return NextResponse.next();
  }

  // ── Mutation endpoints — standard limit ───────────────────────────
  if (isMutation(pathname, request.method)) {
    const result = mutationLimiter.check(ip);
    if (!result.allowed) {
      return new NextResponse(
        JSON.stringify({
          error: "Demasiadas solicitudes. Intente de nuevo en unos segundos.",
          retryAfterMs: result.resetMs,
        }),
        {
          status: 429,
          headers: {
            "Content-Type": "application/json",
            "Retry-After": String(Math.ceil(result.resetMs / 1000)),
            "X-RateLimit-Remaining": "0",
          },
        },
      );
    }
  }

  return NextResponse.next();
}

// ─── Matcher ──────────────────────────────────────────────────────────
// Only run on API routes and admin login — not on static assets, pages, etc.

export const config = {
  matcher: ["/api/:path*", "/admin/login"],
};
