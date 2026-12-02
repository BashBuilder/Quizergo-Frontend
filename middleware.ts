import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Next.js 16 rejects `runtime = "edge"` for middleware; Cloudflare Pages
// (next-on-pages) still needs an edge function, which this runtime emits.
export const runtime = "experimental-edge";

// Routes that require authentication. Quiz setup, taking and marking are
// public: a visitor can sit a paper without an account.
const protectedRoutes = ["/dashboard", "/qbot"];

// Public routes that should allow access even with token
const publicRoutes = [
  "/login",
  "/register",
  "/confirm",
  "/forgot-password",
  "/privacy",
  "/terms",
  "/cookies",
  "/",
  "/subjects",
];

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // The Google callback redirects straight to a protected page (e.g.
  // /dashboard) with a one-time ticket. That ticket is exchanged by the
  // client on /login or /register, so forward the callback there with the
  // oauth/ticket params intact instead of dropping them in the auth redirect.
  const oauth = searchParams.get("oauth");
  if (
    (oauth === "success" || oauth === "failed") &&
    pathname !== "/login" &&
    pathname !== "/register"
  ) {
    const target = new URL("/login", request.url);
    searchParams.forEach((value, key) => target.searchParams.set(key, value));
    return NextResponse.redirect(target);
  }

  // Allow access to public routes
  if (publicRoutes.some((route) => pathname === route || pathname.startsWith(route + "?"))) {
    return NextResponse.next();
  }

  // Check for access token in cookies
  const hasToken = request.cookies.get("quizergo_token");

  // If no token, redirect to login for protected routes
  if (!hasToken && protectedRoutes.some((route) => pathname.startsWith(route))) {
    const loginUrl = new URL("/login", request.url);
    // Preserve the original URL for redirect after login
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - robots.txt
     */
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt).*)",
  ],
};
