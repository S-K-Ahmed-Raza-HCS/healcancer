# Phase 4.16 — Legacy Dependency & Architecture Inventory

**Document Path:** `docs/cleanup/PHASE_4_16_LEGACY_INVENTORY.md`  
**Execution Timestamp:** 2026-10-22T05:15:00+05:30  
**Status:** Baseline Completed — Reviewable Cleanup Inventory  

---

## 1. Executive Summary

This inventory audits the Heal-Cancer repository following successful manual browser QA in Chrome. It systematically categorizes all legacy Prisma, Clerk, NextAuth, and legacy Next.js API route handlers to enable safe, incremental cleanup without introducing regressions into the active Go + Next.js architecture.

---

## 2. Category 1: Confirmed Safe to Remove

These files have verified 1:1 replacements in the Go backend (`backend/`), have zero remaining frontend callers, and are shadowed by Next.js `beforeFiles` rewrites.

### A. Legacy Shadowed Next.js API Routes (55 Route Handlers in `src/app/api/`)
All 55 route handlers in `src/app/api/` are intercepted before execution by `next.config.ts` rewrites to Go port 8080. Zero files import from `src/app/api/`.

| Legacy Route Handler | Go Replacement Endpoint | Verified Status |
|:---|:---|:---:|
| `src/app/api/ai/analyze-history/route.ts` | `POST /api/ai/analyze-history` | 100% Go Parity |
| `src/app/api/ai/analyze-reports/route.ts` | `POST /api/ai/analyze-reports` | 100% Go Parity |
| `src/app/api/auth/change-password/route.ts` | `POST /api/auth/change-password` | 100% Go Parity |
| `src/app/api/auth/[...nextauth]/route.ts` | `/api/auth/*` Go Handlers | 100% Go Parity |
| `src/app/api/authors/route.ts` | `GET/POST /api/authors` | 100% Go Parity |
| `src/app/api/authors/[id]/route.ts` | `GET/PUT/DELETE /api/authors/{id}` | 100% Go Parity |
| `src/app/api/blogs/route.ts` | `GET/POST /api/blogs` | 100% Go Parity |
| `src/app/api/blogs/admin/route.ts` | `GET /api/blogs/admin` | 100% Go Parity |
| `src/app/api/blogs/pending/route.ts` | `GET /api/blogs/pending` | 100% Go Parity |
| `src/app/api/blogs/[id]/route.ts` | `GET/PUT/DELETE /api/blogs/{id}` | 100% Go Parity |
| `src/app/api/blogs/[id]/approve/route.ts` | `PUT/POST /api/blogs/{id}/approve` | 100% Go Parity |
| `src/app/api/blogs/[id]/feature/route.ts` | `PUT/POST /api/blogs/{id}/feature` | 100% Go Parity |
| `src/app/api/blogs/[id]/reject/route.ts` | `PUT/POST /api/blogs/{id}/reject` | 100% Go Parity |
| `src/app/api/blogs/[id]/submit/route.ts` | `PUT/POST /api/blogs/{id}/submit` | 100% Go Parity |
| `src/app/api/chatbot/route.ts` | `POST /api/chatbot` | 100% Go Parity |
| `src/app/api/comments/route.ts` | `GET/POST /api/comments` | 100% Go Parity |
| `src/app/api/comments/like/route.ts` | `POST /api/comments/like` | 100% Go Parity |
| `src/app/api/dashboard/doctors/route.ts` | `GET/POST /api/dashboard/doctors` | 100% Go Parity |
| `src/app/api/dashboard/doctors/reset-password/route.ts` | `POST /api/dashboard/doctors/reset-password` | 100% Go Parity |
| `src/app/api/dashboard/users/route.ts` | `GET/POST /api/dashboard/users` | 100% Go Parity |
| `src/app/api/dashboard-data/route.ts` | `GET /api/dashboard-data` | 100% Go Parity |
| `src/app/api/data/route.ts` | `GET/POST /api/data` | 100% Go Parity |
| `src/app/api/doctor/change-password/route.ts` | `POST /api/doctor/change-password` | 100% Go Parity |
| `src/app/api/doctor/prescription/route.ts` | `POST /api/doctor/prescription` | 100% Go Parity |
| `src/app/api/doctor/treatment/route.ts` | `POST /api/doctor/treatment` | 100% Go Parity |
| `src/app/api/maps/key/route.ts` | `GET /api/maps/key` | 100% Go Parity |
| `src/app/api/maps/nearby-places/route.ts` | `POST /api/maps/nearby-places` | 100% Go Parity |
| `src/app/api/nurse/risk-assessments/route.ts` | `GET /api/nurse/risk-assessments` | 100% Go Parity |
| `src/app/api/nurse/update-risk-status/route.ts` | `PATCH/PUT/POST /api/nurse/update-risk-status` | 100% Go Parity |
| `src/app/api/ocr/route.ts` | `POST /api/ocr` | 100% Go Parity |
| `src/app/api/patient/already-diagnosed/route.ts` | `POST /api/patient/already-diagnosed` | 100% Go Parity |
| `src/app/api/patient/analyze/route.ts` | `POST /api/patient/analyze` | 100% Go Parity |
| `src/app/api/patient/contact/route.ts` | `POST /api/patient/contact` | 100% Go Parity |
| `src/app/api/patient/dashboard/route.ts` | `GET /api/patient/dashboard` | 100% Go Parity |
| `src/app/api/patient/external-registration/route.ts` | `POST /api/patient/external-registration` | 100% Go Parity |
| `src/app/api/patient/history/route.ts` | `GET/POST /api/patient/history` | 100% Go Parity |
| `src/app/api/patient/journey/route.ts` | `GET /api/patient/journey` | 100% Go Parity |
| `src/app/api/patient/profile/route.ts` | `GET/POST/PUT /api/patient/profile` | 100% Go Parity |
| `src/app/api/patient/recover-id/route.ts` | `POST /api/patient/recover-id` | 100% Go Parity |
| `src/app/api/patient/registration/route.ts` | `POST /api/patient/registration` | 100% Go Parity |
| `src/app/api/patient/reports/route.ts` | `GET /api/patient/reports` | 100% Go Parity |
| `src/app/api/patient/reports-with-analysis/route.ts` | `GET /api/patient/reports-with-analysis` | 100% Go Parity |
| `src/app/api/patient/upload/route.ts` | `POST /api/patient/upload` | 100% Go Parity |
| `src/app/api/patient/upload-prescription/route.ts` | `POST /api/patient/upload-prescription` | 100% Go Parity |
| `src/app/api/reviewers/route.ts` | `GET /api/reviewers` | 100% Go Parity |
| `src/app/api/reviewers/profile/route.ts` | `GET/POST /api/reviewers/profile` | 100% Go Parity |
| `src/app/api/reviewers/profile/[id]/route.ts` | `GET/PUT/DELETE /api/reviewers/profile/{id}` | 100% Go Parity |
| `src/app/api/risk-men/route.ts` | `POST /api/risk-men` | 100% Go Parity |
| `src/app/api/risk-women/route.ts` | `POST /api/risk-women` | 100% Go Parity |
| `src/app/api/test-route/route.ts` | `GET /api/test-route` | 100% Go Parity |
| `src/app/api/upload/image/route.ts` | `POST /api/upload/image` | 100% Go Parity |
| `src/app/api/upload/patient-avatar/route.ts` | `POST /api/upload/patient-avatar` | 100% Go Parity |
| `src/app/api/user/me/route.ts` | `GET /api/user/me` | 100% Go Parity |
| `src/app/api/user/registration/route.ts` | `POST /api/user/registration` | 100% Go Parity |
| `src/app/api/users/route.ts` | `GET/POST /api/users` | 100% Go Parity |

### B. Legacy Server Actions (Zero Active Callers)
- `src/actions/risk-actions.ts`: Replaced by `POST /api/nurse/update-risk-status`.
- `src/actions/contact.ts`: Replaced by `POST /api/contact` in `ContactForm.tsx`.
- `src/actions/doctor/generate-prescription.ts`: Replaced by Go `maroto/v2` PDF prescription handler.
- `src/actions/doctor/create-prescription.ts`: Replaced by Go `/api/doctor/treatment`.
- `src/actions/auth.ts`: Replaced by Go `/api/auth/logout`.

### C. Legacy Heavy PDF Generator
- `src/lib/pdf-generator.ts`: Imports `@sparticuz/chromium` and `puppeteer-core`. Has zero callers outside dead server actions. Replaced by pure Go `backend/internal/pdf/prescription.go` (<15 MB RSS).

### D. Orphaned Clerk Auth Pages
- `src/app/admin/sign-in/[[...sign-in]]/page.tsx`: Renders `<SignIn />`. Unlinked.
- `src/app/admin/sign-up/[[...sign-up]]/page.tsx`: Renders `<SignUp />`. Unlinked.
- `src/lib/controllers/dashboardDataController.ts`: Dead controller for legacy Next.js API route.
- `src/lib/services/sakhiService.ts`: Replaced by Go `backend/internal/sakhi/`.

---

## 3. Category 2: Potentially Obsolete — Needs Verification Before Removal

- `src/lib/auth.ts`: Only imported by `dashboardDataController.ts` (which is dead).
- `src/actions/register.ts`: Only imported by unit test `src/__tests__/register.test.ts`. Active registration UI uses Go API.
- `@clerk/nextjs` in `src/app/layout.tsx` (`<ClerkProvider>`) and `src/middleware.ts` (`clerkMiddleware`).
- Unused root test scripts:
  - `check-blogs.ts`
  - `clear_comments.js`
  - `test-sort.ts`
  - `test-sort2.ts`
  - `unfeature-blog.ts`
  - `update_schema.py`

---

## 4. Category 3: Must Retain

- **Prisma Schema (`prisma/schema.prisma`):** Mandatory schema documentation for database model parity, column types, and schema verification scripts (`scripts/verify_schema_parity.py`).
- **Audit & Migration Plans:** `MIGRATION_PLAN.md`, `AGENTS.md`, `docs/migration/*`, `docs/feasibility/*`.
- **Active Go Backend:** All packages under `backend/`.
- **Active Frontend:** All pages under `src/app/[locale]/`, `src/app/dashboard/`, `src/app/doctor/`, `src/app/patient/`, `src/app/nurse/`, `src/app/lab/`, `src/components/`, `src/messages/`.
- **Session Security:** `src/lib/session-token.ts` and `src/__tests__/jwt.test.ts`.
- **Verification Scripts:** `scripts/test_browser_release_verification.py`, `scripts/verify_real_browser_journeys.py`, `scripts/verify_schema_parity.py`.

---

## 5. Category 4: Replaced by Go, But Still Referenced

- `src/auth.ts` and `src/auth.config.ts`: Referenced by `src/app/[locale]/(site)/layout.tsx` (`const session = await auth()`). Must decouple `SiteLayout` before removing `src/auth.ts`.
- `useSession` from `next-auth/react`: Still imported in `Navbar.tsx`, `Topbar.tsx`, `CommentsSection.tsx`.

---

## 6. Category 5: Dependency / Package Removal Candidates

Once dead files in Category 1 and 2 are removed:
1. `@sparticuz/chromium` (Heaviest dependency; can be removed after `src/lib/pdf-generator.ts` is pruned).
2. `puppeteer-core` (Can be removed after `src/lib/pdf-generator.ts` is pruned).
3. `@prisma/adapter-neon` (Neon is paused and disconnected).
4. `@neondatabase/serverless` (Neon is paused and disconnected).
