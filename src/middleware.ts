import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

export default function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Exclude API routes and specific functional routes from next-intl localization
  if (
    path.startsWith("/api") ||
    path.startsWith("/doctor") ||
    path.startsWith("/patient") ||
    path.startsWith("/dashboard") ||
    path.startsWith("/nurse") ||
    path.startsWith("/lab") ||
    path.startsWith("/admin") ||
    path.startsWith("/staff") ||
    path.startsWith("/risk-check") ||
    path.startsWith("/regional") ||
    path.startsWith("/sakhi-care") ||
    path === "/sitemap.xml" ||
    path === "/robots.txt"
  ) {
    return NextResponse.next();
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
