# Architecture Decision Record: Zero-Node Production VPS vs. Next.js Standalone

**Document Version:** 1.0.0  
**Date:** October 21, 2026  
**Status:** PROPOSED FOR PHASE 4 PLANNING  
**Repository:** `D:\Codes\GO\Heal-cancer`  
**Database Target:** `healcancer_test` on `127.0.0.1:5432` (Local Only)

---

## 1. Context and Problem Statement

The Heal-Cancer platform migration plan ([MIGRATION_PLAN.md](file:///d:/Codes/GO/Heal-cancer/MIGRATION_PLAN.md)) specifies a target production environment on a resource-constrained **1 vCPU / 1 GB RAM VPS** with a self-hosted PostgreSQL 16 database. 

Under the approved architecture principles:
- **Rule 4 (Zero-Node Production Policy):** "No Node.js runtime, npm, or pm2 may run in production on the 1 GB VPS."
- **Rule 2 (Backend Engine):** Pure Go compiled binary (`go-chi/chi/v5` + `jackc/pgx/v5`) handles all API routes, authentication, business logic, and database operations (< 35 MB RAM).
- **Rule 1 (Web Server):** Caddy v2 handles TLS, static asset delivery, compression, and reverse-proxying `/api/*` to Go (< 25 MB RAM).

Currently, the Next.js frontend is running in **standalone mode** (`output: "standalone"` via `node .next/standalone/server.js`), which requires an active Node.js process consuming ~120–250 MB RAM. This document formally evaluates the two architectural pathways to achieve stable production deployment.

---

## 2. Option Comparison

### Option A: Retain Next.js Standalone (Accept Node.js Runtime in Production)

In this approach, Next.js remains a Node.js server running in standalone mode behind Caddy v2.

#### Characteristics
- **Process Architecture:** Caddy v2 (Port 80/443) -> Next.js Standalone (Port 3000) -> Go API Service (Port 8080) -> PostgreSQL (Port 5432).
- **Memory Footprint:**
  - PostgreSQL 16: ~65 MB
  - Go Backend (`api.exe`): ~28 MB
  - Caddy v2: ~22 MB
  - Next.js Standalone (Node.js): ~180–260 MB
  - **Total Baseline RSS:** ~295–375 MB. On a 1 GB VPS, this leaves ~600 MB buffer.
- **Advantages:**
  - Preserves Next.js Server-Side Rendering (SSR) for localized pages (`/[locale]/*`) and blog dynamic metadata (`generateMetadata`).
  - Preserves `next-intl` Edge/Node middleware for automatic language detection and routing.
  - Retains `@clerk/nextjs` middleware and server-side authentication for admin portals without refactoring.
  - Zero changes needed to remaining SSR pages or existing legacy Route Handlers in `src/app/api/`.
- **Risks & Tradeoffs:**
  - Violates the strict Zero-Node Production Policy in Section 2 of `AGENTS.md`.
  - Node.js garbage collection spikes under concurrent traffic could trigger Linux OOM-killer on a 1 GB VPS.
  - Requires maintaining Node.js LTS runtime, npm dependencies, and security patches on the VPS.

---

### Option B: Pre-Compiled Static Export (`output: 'export'`) + Pure Go Backend (Zero-Node VPS)

In this approach, the frontend is compiled into a pure static directory (`out/` or `public_html/`) during CI/CD on a build machine. The 1 GB VPS runs only Caddy v2, the Go binary, and PostgreSQL.

#### Characteristics
- **Process Architecture:** Caddy v2 (Port 80/443) serves static HTML/JS/CSS from `/opt/healcancer/current/public_html` and reverse proxies `/api/*` directly to Go binary (Port 8080).
- **Memory Footprint:**
  - PostgreSQL 16: ~65 MB
  - Go Backend: ~28 MB
  - Caddy v2: ~22 MB
  - Node.js runtime: **0 MB** (absent from VPS)
  - **Total Baseline RSS:** **~115 MB**. On a 1 GB VPS, ~885 MB remains available for OS cache and database buffers.
- **Advantages:**
  - Strictly complies with the Zero-Node Policy.
  - Near-zero VPS attack surface (no Node runtime, no npm packages, no Node vulnerabilities).
  - High performance: Caddy serves static assets with kernel `sendfile` and zero runtime overhead.
- **Current Blockers (What Prevents Immediate Cutover):**
  1. **Next.js Middleware (`src/middleware.ts`):** `next-intl` and `clerkMiddleware` cannot run in static export mode. Caddy rewrite rules must replace `next-intl` locale routing, or all routes must use client-side locale detection.
  2. **Dynamic Server Components:**
     - `src/app/[locale]/blogs/[slug]/page.tsx` uses dynamic SSR and metadata queries. Must implement `generateStaticParams()` to pre-render static HTML at build time.
     - `src/app/dashboard/*` pages import `@/lib/prisma` directly in server components. Must be converted to `"use client"` React components that consume Go `/api/admin/*` endpoints.
     - `src/app/doctor/prescription/[riskId]` and `src/app/doctor/treatment/[id]` must be converted to client SPA routes.
  3. **Existing Route Handlers in `src/app/api/`:** `next build` with `output: 'export'` fails if any dynamic `route.ts` handlers remain in `src/app/api/`. Under current governance rules, agents are prohibited from deleting legacy route handlers until Phase 4 static export authorization is formally granted.
  4. **Clerk Authentication:** Admin sign-in relies on Clerk's server components and SDK, which require Node.js runtime. To achieve zero-Node, admin authentication must transition to Go-native sessions/tokens.

---

## 3. Inventory of Features and Routes Impacting Zero-Node Cutover

| Category | Component / Route | Current Dependency | Zero-Node Requirement |
|---|---|---|---|
| **Middleware** | `src/middleware.ts` | `next-intl/middleware`, `clerkMiddleware` | Migrate locale routing to Caddy rewrite rules (`rewrite / /en{uri}`); migrate Clerk to Go auth. |
| **Blog Pages** | `src/app/[locale]/blogs/[slug]` | Dynamic SSR with Prisma / DB | Implement `generateStaticParams()` for build-time generation or fetch via Go API. |
| **Admin Dashboard** | `src/app/dashboard/*` (12 pages) | Server Components with direct Prisma | Refactor to client-side components fetching Go `/api/dashboard/*` and `/api/admin/*`. |
| **Doctor Portals** | `src/app/doctor/prescription/[riskId]`, `[id]` | Dynamic SSR params | Refactor to client-side dynamic routes with Go API data loading. |
| **Legacy APIs** | `src/app/api/**/route.ts` (55 routes) | Next.js App Router API handlers | Excluded from build via build script or moved to legacy archive once Go parity is 100%. |
| **Auth Engine** | `@clerk/nextjs`, `@auth/prisma-adapter` | Node.js runtime | Transition all auth callers to Go dual-verifier (Argon2id + Bcrypt). |

---

## 4. Phase 4.3 Recommended Migration Path

1. **Phase 4.3 Status (Completed):**
   - All 6 legacy Server Actions (`src/actions/*`) have had their active frontend component callers migrated to client-side `fetch()` hitting pure Go HTTP endpoints via Next.js rewrites.
   - Zero active frontend components call legacy Server Actions or Prisma directly.
   - Comprehensive test suite (18 action integration tests + 10 live HTTP journeys + 10 browser Chrome tests) passes 100%.

2. **Transition Strategy for Phase 4.4 / Phase 5:**
   - **Step 1 (Audit & Pre-rendering):** Add `generateStaticParams` to blog and localized routes so they can pre-render static HTML.
   - **Step 2 (Dashboard Client Refactor):** Convert `src/app/dashboard/*` from Prisma server components to client SPA components calling Go endpoints.
   - **Step 3 (Proof-of-Concept Export):** Execute isolated build test `NEXT_PUBLIC_EXPORT=true next build` into a separate directory (`out/`) without deleting `src/app/api/`.
   - **Step 4 (VPS Caddy Rules):** Configure Caddyfile with locale prefixing rules to match `next-intl` behavior without Node.js.
   - **Step 5 (Fallback Option):** If static export requires extensive redesign of admin tables, deploy Next.js standalone as a temporary container/systemd service behind Caddy while VPS memory is monitored under load.

---

## 5. Decision Summary

- For **local development and Phase 4 testing**, Next.js standalone serving reverse-proxied Go endpoints is stable and verified (10/10 browser tests, 18/18 action tests).
- For **production on the 1 GB VPS**, Option B (Zero-Node via static export) remains the authoritative target architecture. Full static export transition should be executed in Phase 4.4 once the 12 dashboard Prisma pages are converted to client components.
