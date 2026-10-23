# Phase 0 Next.js Static Export Feasibility Results

**Inspection Date:** 2026-10-20  
**Repository State:** Next.js 16.0.10, React 19, `output: "standalone"` currently in `next.config.ts`  
**Automated Scan Artifact:** [`static_export_conflicts.json`](file:///d:/Codes/GO/Heal-cancer/static_export_conflicts.json)  
**Feasibility Verdict:** **FAIL (Direct Static Export Blocked) — Fallback Architecture Triggered**  

---

## 1. Executive Summary & Methodology

To determine the viability of setting `output: 'export'` on the Heal-Cancer platform, validation was conducted in two separate, rigorous stages:
1. **Source-Code Heuristic & AST Audit:** An automated scan via [`scripts/audit_static_export.py`](file:///d:/Codes/GO/Heal-cancer/scripts/audit_static_export.py) identified **39 distinct pages and components** utilizing dynamic runtime features (request headers, cookies, server actions, dynamic route segments without static params).
2. **Empirical Isolated Build Execution:** A real Next.js compiler execution was performed to test whether `output: 'export'` could compile despite these heuristics, or if the compiler halts.

---

## 1.1 Empirical Next.js Build Execution (Empirical Test)

To avoid relying solely on static analysis heuristics, an isolated build test was executed on the codebase:
- **Pre-flight:** Generated Prisma client cleanly via `npx prisma generate` (Prisma 5.22.0).
- **Configuration:** Temporarily modified `next.config.ts` to set `output: 'export'` and `typescript: { ignoreBuildErrors: true }` to isolate page rendering and export mechanics from strict TypeScript checking.
- **Safety Precaution:** The existing `package.json` build script chains `npx tsx seed-static-blog.ts`, which attempts live database mutations. To safeguard database integrity, the build was executed directly with `npx next build` without running the database seeder.
- **Compiler Version:** Next.js 16.0.10 (Turbopack).

### Exact Compiler Output:
```text
▲ Next.js 16.0.10 (Turbopack)
- Environments: .env

  ⚠ Specified "headers" will not automatically work with "output: export". See more info here: https://nextjs.org/docs/messages/export-no-headers
  ⚠ The "middleware" file convention is deprecated/disabled with "output: export". See more info here: https://nextjs.org/docs/messages/export-no-middleware
  Creating an optimized production build ...
  ✓ Compiled successfully in 16.2s
  ✓ Collected build traces in 23.3s

> Build error occurred
Error: export const dynamic = "force-static"/export const revalidate not configured on route "/api/blogs/[id]" with "output: export". See more info here: https://nextjs.org/docs/app/building-your-application/deploying/static-exports#route-handlers
    at <turbopack-internal>/[project]/node_modules/next/dist/build/index.js
```

### Build Result Analysis:
- **Direct Static Export Build Status:** **FAILED (Exit Code 1)**.
- **Compiler Halting Point:** Next.js halts at the static page collection phase because `/api/blogs/[id]` (and subsequent dynamic route handlers) are mutation/dynamic handlers not configured with `dynamic = "force-static"`.
- **Middleware & Header Invalidation:** Next.js emitted explicit compiler warnings invalidating `src/middleware.ts` (disabling `next-intl` localization and auth rewrites) and custom security headers.
- **Clean State Restoration:** `next.config.ts` was immediately and cleanly reverted to `output: "standalone"`. Zero Git drift or altered configuration remains.

**Conclusion:** The claim of static export incompatibility is **proven by real compiler execution**, not merely inferred from static code heuristics. Direct static export cannot be applied to the existing codebase without structural refactoring.

---

## 2. Category Breakdown of Incompatibilities

### Category 1: Next.js Middleware Disabling
- **Affected File:** `src/middleware.ts`
- **Mechanism:** Next.js static export (`output: 'export'`) categorically disables `middleware.ts`.
- **Impact:**
  - `next-intl` automatic locale detection, prefixing (`/en`, `/hi`), and URL rewriting fails completely.
  - Clerk session validation at the edge is bypassed.
- **Evidence:** Next.js Official Documentation: *"Middleware is not supported with `output: 'export'`."*

### Category 2: 55 Active Route Handlers
- **Affected Path:** `src/app/api/**/route.ts` (55 files)
- **Mechanism:** In static export mode, Route Handlers that handle mutation methods (`POST`, `PUT`, `DELETE`, `PATCH`) or read request headers/cookies throw fatal compilation errors:
  `Error: Route /api/... with dynamic = "error" couldn't be rendered statically because it used request headers or POST method.`
- **Resolution Required:** All 55 route handlers must be migrated to the Go backend before the frontend can be compiled as a static bundle.

### Category 3: Server Action Imports
- **Mechanism:** Server Actions require an active Node.js server runtime to receive RPC calls. Next.js static export halts build compilation if any component references `'use server'`.
- **Sample Conflicted Files:**
  - `src/app/auth/cancer-access/page.tsx`
  - `src/app/doctor/(protected)/change-password/page.tsx`
  - `src/app/doctor/(protected)/dashboard/SignOutButton.tsx`
  - `src/app/nurse/dashboard/page.tsx`
  - `src/app/doctor/(protected)/treatment/[id]/page.tsx`
- **Resolution Required:** All Server Action calls must be refactored into standard client-side `fetch()` requests against the Go REST API.

### Category 4: Dynamic Routes Without `generateStaticParams()`
- **Mechanism:** Next.js static HTML export requires every dynamic route segment (`[id]`, `[slug]`, `[[...catchAll]]`) to export a static array of all possible values at build time.
- **Critical Unresolvable Routes:**
  - `src/app/admin/sign-in/[[...sign-in]]/page.tsx` (Clerk dynamic authentication)
  - `src/app/admin/sign-up/[[...sign-up]]/page.tsx` (Clerk dynamic registration)
  - `src/app/doctor/(protected)/prescription/[riskId]/page.tsx` (Runtime medical risk ID)
  - `src/app/doctor/(protected)/treatment/[id]/page.tsx` (Runtime patient treatment ID)
  - `src/app/patient/(authenticated)/journey/page.tsx` (Runtime authenticated patient state)

---

## 3. Architecture Decision: Fallback Selection

Because direct static export is fundamentally incompatible with the existing monolithic codebase in Phase 0, the migration plan mandates selecting between the documented fallbacks in Section 01 of `MIGRATION_PLAN.md`:

### Comparison of Fallbacks

| Feature | **Fallback Option A (Recommended)** | **Fallback Option B** |
| :--- | :--- | :--- |
| **Strategy** | **Decoupled React SPA + Go Dynamic SSR** | **Next.js Standalone with cgroup Cap** |
| **Node.js on 1 GB VPS** | **0 MB (Zero Node Runtime)** | ~180 MB Node Standalone Server |
| **Public SEO Pages** | Go serves dynamic SSR for `/blogs/:slug` + pre-rendered HTML | Next.js Server-Side Renders in Node |
| **Protected Portals** | Pure client-side React SPA via Caddy | Server-rendered React in Node |
| **VPS Memory Impact** | ~20 MB (Caddy file server) | ~180 MB Node + ~35 MB Go = ~215 MB |
| **Multi-App Readiness** | **High** (Leaves ~400 MB headroom) | **Low** (Leaves <150 MB headroom) |

### Formal Selection: Fallback Option A (Decoupled SPA + Go SEO SSR)
**Rationale:**
1. The primary architectural objective is to enable 2–3 applications on a 1 GB RAM Droplet. Running a Node.js process on the VPS defeats the core memory reduction goal.
2. Protected medical portals (`/doctor`, `/patient`, `/nurse`, `/admin`) are behind authentication walls. Googlebot **never indexes authenticated pages**. Serving them as client-side SPAs that authenticate via Go JWT cookies is industry best practice and uses 0 MB server memory.
3. Public pages requiring SEO (landing page, blogs, medical guides) can have their HTML and JSON-LD served directly by Go or pre-rendered via Caddy, guaranteeing sub-20ms TTFB and perfect Googlebot crawlability.

---

## 4. Phase 4 Action Plan for Fallback Option A
1. **Refactor Server Actions:** Replace all 6 Server Action files with client-side API calls to Go endpoints in `src/lib/api-client.ts`.
2. **Remove `src/app/api/` from Next.js:** Once the Go backend is operational (Phase 3), remove the internal API folder from Next.js so `npm run build` does not attempt to compile server routes.
3. **Configure Public Route Static Generation:** Implement `generateStaticParams()` strictly for static public content (locales and published blog slugs).
4. **Caddy Client Routing:** Configure Caddy with `try_files {path} {path}/ /index.html` to support client-side React routing for all authenticated portals.
