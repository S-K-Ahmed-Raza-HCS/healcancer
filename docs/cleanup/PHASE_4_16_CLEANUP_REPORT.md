# Phase 4.16 — Legacy Architecture Cleanup Report

**Document Path:** `docs/cleanup/PHASE_4_16_CLEANUP_REPORT.md`  
**Execution Timestamp:** 2026-10-22T05:35:00+05:30  
**Status:** COMPLETE — All Batches Verified  

---

## 1. Executive Summary

Following manual browser QA in Chrome, a systematic, multi-batch local codebase cleanup was performed to remove obsolete files from the replaced Next.js API, Prisma, Clerk, and NextAuth architecture. 

All deletions were executed in small, reviewable batches with automated regression checks (Go tests, Go vet, Go build, TypeScript type checking, Vitest unit tests, and Playwright/HTTP functional verification) after every step.

---

## 2. Files Deleted (Grouped by Batch)

### Batch 1: Dead Shadowed Route Handlers (55 Files)
All 55 legacy route handlers in `src/app/api/` were shadowed by Next.js `beforeFiles` rewrites (and production Caddy reverse proxy) to the Go backend (`:8080`), with zero internal imports from frontend components.

1. `src/app/api/ai/analyze-history/route.ts`
2. `src/app/api/ai/analyze-reports/route.ts`
3. `src/app/api/auth/[...nextauth]/route.ts`
4. `src/app/api/auth/change-password/route.ts`
5. `src/app/api/authors/[id]/route.ts`
6. `src/app/api/authors/route.ts`
7. `src/app/api/blogs/[id]/approve/route.ts`
8. `src/app/api/blogs/[id]/feature/route.ts`
9. `src/app/api/blogs/[id]/reject/route.ts`
10. `src/app/api/blogs/[id]/route.ts`
11. `src/app/api/blogs/[id]/submit/route.ts`
12. `src/app/api/blogs/admin/route.ts`
13. `src/app/api/blogs/pending/route.ts`
14. `src/app/api/blogs/route.ts`
15. `src/app/api/chatbot/route.ts`
16. `src/app/api/comments/like/route.ts`
17. `src/app/api/comments/route.ts`
18. `src/app/api/dashboard-data/route.ts`
19. `src/app/api/dashboard/doctors/reset-password/route.ts`
20. `src/app/api/dashboard/doctors/route.ts`
21. `src/app/api/dashboard/users/route.ts`
22. `src/app/api/data/route.ts`
23. `src/app/api/doctor/change-password/route.ts`
24. `src/app/api/doctor/prescription/route.ts`
25. `src/app/api/doctor/treatment/route.ts`
26. `src/app/api/maps/key/route.ts`
27. `src/app/api/maps/nearby-places/route.ts`
28. `src/app/api/nurse/risk-assessments/route.ts`
29. `src/app/api/nurse/update-risk-status/route.ts`
30. `src/app/api/ocr/route.ts`
31. `src/app/api/patient/already-diagnosed/route.ts`
32. `src/app/api/patient/analyze/route.ts`
33. `src/app/api/patient/contact/route.ts`
34. `src/app/api/patient/dashboard/route.ts`
35. `src/app/api/patient/external-registration/route.ts`
36. `src/app/api/patient/history/route.ts`
37. `src/app/api/patient/journey/route.ts`
38. `src/app/api/patient/profile/route.ts`
39. `src/app/api/patient/recover-id/route.ts`
40. `src/app/api/patient/registration/route.ts`
41. `src/app/api/patient/reports-with-analysis/route.ts`
42. `src/app/api/patient/reports/route.ts`
43. `src/app/api/patient/upload-prescription/route.ts`
44. `src/app/api/patient/upload/route.ts`
45. `src/app/api/reviewers/profile/[id]/route.ts`
46. `src/app/api/reviewers/profile/route.ts`
47. `src/app/api/reviewers/route.ts`
48. `src/app/api/risk-men/route.ts`
49. `src/app/api/risk-women/route.ts`
50. `src/app/api/test-route/route.ts`
51. `src/app/api/upload/image/route.ts`
52. `src/app/api/upload/patient-avatar/route.ts`
53. `src/app/api/user/me/route.ts`
54. `src/app/api/user/registration/route.ts`
55. `src/app/api/users/route.ts`

### Batch 2: Obsolete Server Actions, Dead Controllers, and Clerk Auth Pages (12 Files)
1. `src/actions/risk-actions.ts`: Dead action replaced by Go `POST /api/nurse/update-risk-status`.
2. `src/actions/contact.ts`: Dead action replaced by Go `POST /api/contact`.
3. `src/actions/doctor/generate-prescription.ts`: Dead action replaced by Go `maroto/v2` prescription handler.
4. `src/actions/doctor/create-prescription.ts`: Dead action replaced by Go `POST /api/actions/doctor/create-prescription`.
5. `src/actions/auth.ts`: Dead action replaced by Go `POST /api/actions/auth/logout`.
6. `src/actions/register.ts`: Dead action replaced by Go `POST /api/patient/registration`.
7. `src/__tests__/register.test.ts`: Unit test for dead `register.ts` server action.
8. `src/lib/pdf-generator.ts`: Legacy heavy Chromium PDF renderer replaced by pure Go `backend/internal/pdf/`.
9. `src/lib/controllers/dashboardDataController.ts`: Dead controller for legacy API route.
10. `src/lib/services/sakhiService.ts`: Replaced by pure Go `backend/internal/sakhi/`.
11. `src/lib/auth.ts`: Old Clerk/Prisma helper only used by dead controller.
12. `src/app/admin/sign-in/[[...sign-in]]/page.tsx` & `src/app/admin/sign-up/[[...sign-up]]/page.tsx`: Orphaned Clerk sign-in/up pages replaced by `/staff/login`.

### Batch 3: Dead Root Scratch Scripts (6 Files)
1. `check-blogs.ts`: Ad-hoc Prisma debug script.
2. `clear_comments.js`: Ad-hoc Prisma deletion script.
3. `test-sort.ts`: Ad-hoc blog sorting test script.
4. `test-sort2.ts`: Ad-hoc blog sorting test script.
5. `unfeature-blog.ts`: Ad-hoc blog mutation script.
6. `update_schema.py`: Ad-hoc regex replacement script.

---

## 3. Files Retained and Reasons for Retention

| File / Directory | Rationale for Retention |
|:---|:---|
| `prisma/schema.prisma` | **Mandatory Reference Schema:** Retained for schema documentation, model field definitions, and schema parity verification scripts (`scripts/verify_schema_parity.py`). |
| `backend/` (All 14 packages) | **Active Production Engine:** Pure Go compiled backend servicing all API routes and background workflows. |
| `src/lib/session-token.ts` | **Session Cryptography:** Core client/edge session token verification helper with timing-safe HMAC validation. |
| `src/__tests__/jwt.test.ts` & `risk.test.ts` | **Active Test Suites:** Core cryptographic security and risk calculation unit tests. |
| `src/app/[locale]/` | **Active Public Frontend:** Localized public pages, blog portal, risk checks, and patient flows. |
| `src/app/dashboard/`, `doctor/`, `patient/`, `nurse/`, `lab/` | **Active Portals:** Role-protected portals consuming Go backend APIs. |
| `src/auth.ts` & `src/auth.config.ts` | **Retained Reference:** Kept until final NextAuth decoupling in Phase 5 static export adaptation. |
| `scripts/` (Verification scripts) | **Release Verification Suite:** Comprehensive automated test harnesses. |
| `docs/migration/`, `docs/feasibility/`, `docs/cleanup/` | **Governance & Audit Trail:** Formal migration documentation required by workspace rules. |

---

## 4. Dependencies Removed

| Package | Category | Evidence Supporting Removal |
|:---|:---:|:---|
| `@sparticuz/chromium` | `dependencies` | Previously imported only by `src/lib/pdf-generator.ts`. Replaced by Go native vector rendering (`maroto/v2`, <15 MB RSS). Pruned along with 52 transitive packages. |
| `puppeteer-core` | `dependencies` | Previously imported only by `src/lib/pdf-generator.ts`. Zero remaining imports in project. |
| `@clerk/nextjs` | `dependencies` | Pruned from `src/app/layout.tsx` (`<ClerkProvider>`) and `src/middleware.ts` (`clerkMiddleware`). All admin/staff authentication is handled by Go JWT authentication at `/staff/login`. Pruned along with 11 transitive packages. |

---

## 5. Tests Executed & Exact Results

### Go Backend Verification (`backend/`)
- **`go test -count=1 ./...`**: **PASS** (100% across all 14 packages)
  - `healcancer/backend/internal/auth`: PASS (3.874s)
  - `healcancer/backend/internal/chatbot`: PASS (3.048s)
  - `healcancer/backend/internal/config`: PASS (0.886s)
  - `healcancer/backend/internal/database`: PASS (3.111s)
  - `healcancer/backend/internal/gemini`: PASS (3.006s)
  - `healcancer/backend/internal/ocr`: PASS (3.056s)
  - `healcancer/backend/internal/pdf`: PASS (5.171s)
  - `healcancer/backend/internal/places`: PASS (0.904s)
  - `healcancer/backend/internal/repository`: PASS (1.390s)
  - `healcancer/backend/internal/risk`: PASS (0.450s)
  - `healcancer/backend/internal/sakhi`: PASS (0.912s)
  - `healcancer/backend/internal/server`: PASS (20.771s)
  - `healcancer/backend/internal/storage`: PASS (0.715s)
- **`go vet ./...`**: **PASS** (0 warnings/errors)
- **`go build ./...`**: **PASS** (0 compiler errors)

### Frontend Verification (`hospital@0.1.0`)
- **`npx tsc --noEmit`**: **PASS** (0 type errors)
- **`npm run test` (Vitest v4.1.8)**: **PASS**
  - `src/__tests__/risk.test.ts` (5 tests): PASS
  - `src/__tests__/jwt.test.ts` (12 tests): PASS
  - Total: 2 test files, 17/17 tests passing (235ms)

### Functional Release Journeys (`scripts/test_browser_release_verification.py`)
- **Summary:** **10/10 Journeys PASSED (100%)**
  - Journey 1: Valid public-site sign-in (200 OK + HttpOnly cookie)
  - Journey 2: Invalid credentials fail-closed rejection (401 Unauthorized)
  - Journey 3: Public registration with Argon2id hash (201 Created)
  - Journey 4: Session persistence across requests (200 OK)
  - Journey 5: Logout invalidation of protected access (401 Unauthorized)
  - Journey 6: Force password change redirect flag (200 OK)
  - Journey 7: Lab-owner access & unauthorized role rejection (200 OK)
  - Journey 8: RBAC validation across 5 personas (Patient, Doctor, Nurse, Admin, Superadmin) (200 OK)
  - Journey 9: Tampered, malformed, and expired token rejection (401 Unauthorized)
  - Journey 10: Contract adherence across routes (200 OK)

---

## 6. Pre-existing & Newly Discovered Issues

1. **Pre-existing Blog Foreign Key Constraint:**
   - The PostgreSQL `"Blog"` table has a legacy constraint `Blog_authorId_fkey REFERENCES "User"("clerkId")`. Newly created Go users must have `clerkId = id` populated to prevent FK violation on blog creation. Documented and resolved in Phase 4.15.
2. **Next.js Dev WebSocket CSP:**
   - In `next.config.ts`, `connect-src` contains `https: wss:`, causing benign dev-server HMR warnings on `ws://127.0.0.1:3000/_next/webpack-hmr`. This does not impact production (which uses HTTPS/WSS with Caddy).

---

## 7. Remaining Legacy Dependencies & Unresolved Migration Work

1. **`next-auth` & `@auth/prisma-adapter`:**
   - Still present in `package.json` because `src/auth.ts` and `src/app/[locale]/(site)/layout.tsx` have fallback session references. Decoupling will occur in Phase 5 during static export optimization.
2. **`@prisma/client` & `prisma`:**
   - Kept in `package.json` for read-only schema generation (`prisma generate`) and schema parity tests (`scripts/verify_schema_parity.py`).

---

## 8. Mandatory Safety Confirmations

- **Remote Operations:** Zero remote deployments, zero remote Git pushes/commits/resets, zero DNS changes, and zero connections to Neon or production databases occurred.
- **Database Safety:** Only local `healcancer_test` on `127.0.0.1:5432` was accessed. Zero tables, columns, or data were dropped.
- **Working Tree Preservation:** All pre-existing modified and untracked files have been completely preserved without modification or stashing.
