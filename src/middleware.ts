import { clerkMiddleware } from "@clerk/nextjs/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

export default clerkMiddleware((auth, req) => {
  // Exclude specific functional routes from next-intl localization
  const path = req.nextUrl.pathname;
  if (
    path.startsWith("/doctor") ||
    path.startsWith("/patient") ||
    path.startsWith("/dashboard") ||
    path.startsWith("/nurse") ||
    path.startsWith("/lab") ||
    path.startsWith("/api") ||
    path.startsWith("/admin") ||
    path.startsWith("/staff") ||
    path.startsWith("/risk-check") ||
    path.startsWith("/sakhi-care") ||
    path === "/sitemap.xml" ||
    path === "/robots.txt"
  ) {
    return;
  }

  return intlMiddleware(req);
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
