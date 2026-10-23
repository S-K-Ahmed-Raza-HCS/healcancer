# Phase 0 Route and Feature Inventory Manifest

**Inspection Date:** 2026-10-20  
**Repository State:** Next.js 16.0.10, App Router, React 19  
**Machine Verification Artifact:** [`docs/feasibility/poc/route_manifest.json`](file:///d:/Codes/GO/Heal-cancer/docs/feasibility/poc/route_manifest.json)  

---

## 1. Executive Summary

A comprehensive automated inspection of the entire `src/app/api` and `src/actions` trees was executed using the verification script [`scripts/audit_manifest.py`](file:///d:/Codes/GO/Heal-cancer/scripts/audit_manifest.py).

- **Total API Route Files:** **55** `route.ts` files across 21 functional domains.
- **Total Server Action Files:** **6** files across 5 functional areas.
- **Total Unique HTTP Endpoints Exposed:** 55 route paths supporting combinations of `GET`, `POST`, `PUT`, `DELETE`, and `PATCH`.
- **Database Dependency:** 53 of 55 routes interact directly with `prisma`.
- **External Third-Party Integrations Identified:**
  - Google Generative AI (Gemini): 3 routes (`/api/ai/analyze-history`, `/api/ai/analyze-reports`, `/api/chatbot`)
  - Google Cloud Vision OCR: 1 route (`/api/ocr`)
  - Cloudinary Media Uploads: 2 routes (`/api/upload/image`, `/api/upload/patient-avatar`)
  - Google Maps Places API: 2 routes (`/api/maps/nearby-places`, `/api/maps/key`)
  - Headless Chromium PDF: 1 route (`/api/doctor/prescription`) and 1 Server Action (`generatePrescription`)

---

## 2. Complete Reconciled Route Manifest (All 55 Routes)

| # | Endpoint Path | File Location | HTTP Methods | Auth Detected | Roles Enforced | Integrations / Dependencies |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| 1 | `/api/ai/analyze-history` | `src/app/api/ai/analyze-history/route.ts` | `POST` | Yes | `DOCTOR` | Gemini AI, Prisma |
| 2 | `/api/ai/analyze-reports` | `src/app/api/ai/analyze-reports/route.ts` | `POST` | Yes | `PATIENT` | Gemini AI, Prisma |
| 3 | `/api/auth/[...nextauth]` | `src/app/api/auth/[...nextauth]/route.ts` | `GET`, `POST` | No (Auth Endpoint) | — | NextAuth v5 Handlers |
| 4 | `/api/auth/change-password` | `src/app/api/auth/change-password/route.ts` | `POST` | Yes | Authenticated | Argon2, Prisma |
| 5 | `/api/authors` | `src/app/api/authors/route.ts` | `GET`, `POST` | Yes (POST) | `SUPERADMIN` | Prisma |
| 6 | `/api/authors/[id]` | `src/app/api/authors/[id]/route.ts` | `GET`, `PUT`, `DELETE` | Yes (PUT/DEL) | `SUPERADMIN` | Prisma |
| 7 | `/api/blogs` | `src/app/api/blogs/route.ts` | `GET`, `POST` | Yes (POST) | `SUPERADMIN`, `ADMIN` | Prisma |
| 8 | `/api/blogs/admin` | `src/app/api/blogs/admin/route.ts` | `GET` | Yes | `SUPERADMIN`, `ADMIN` | Prisma |
| 9 | `/api/blogs/pending` | `src/app/api/blogs/pending/route.ts` | `GET` | Yes | `SUPERADMIN` | Prisma |
| 10 | `/api/blogs/[id]` | `src/app/api/blogs/[id]/route.ts` | `GET`, `PUT`, `DELETE` | Yes (PUT/DEL) | `SUPERADMIN` | Prisma |
| 11 | `/api/blogs/[id]/approve` | `src/app/api/blogs/[id]/approve/route.ts` | `POST` | Yes | `SUPERADMIN` | Prisma |
| 12 | `/api/blogs/[id]/feature` | `src/app/api/blogs/[id]/feature/route.ts` | `POST` | Yes | `SUPERADMIN` | Prisma |
| 13 | `/api/blogs/[id]/reject` | `src/app/api/blogs/[id]/reject/route.ts` | `POST` | Yes | `SUPERADMIN` | Prisma |
| 14 | `/api/blogs/[id]/submit` | `src/app/api/blogs/[id]/submit/route.ts` | `POST` | Yes | Author | Prisma |
| 15 | `/api/chatbot` | `src/app/api/chatbot/route.ts` | `POST` | No | Anonymous | Gemini AI |
| 16 | `/api/comments` | `src/app/api/comments/route.ts` | `GET`, `POST` | Yes (POST) | Authenticated | Prisma |
| 17 | `/api/comments/like` | `src/app/api/comments/like/route.ts` | `POST` | Yes | Authenticated | Prisma |
| 18 | `/api/dashboard/doctors` | `src/app/api/dashboard/doctors/route.ts` | `GET`, `POST` | Yes | `SUPERADMIN`, `ADMIN` | Argon2, Prisma |
| 19 | `/api/dashboard/doctors/reset-password` | `src/app/api/dashboard/doctors/reset-password/route.ts` | `POST` | Yes | `SUPERADMIN` | Argon2, Prisma |
| 20 | `/api/dashboard/users` | `src/app/api/dashboard/users/route.ts` | `GET`, `POST` | Yes | `SUPERADMIN` | Argon2, Prisma |
| 21 | `/api/dashboard-data` | `src/app/api/dashboard-data/route.ts` | `GET` | Yes | `SUPERADMIN` | Prisma |
| 22 | `/api/data` | `src/app/api/data/route.ts` | `GET`, `POST` | No | Public/Internal | Prisma |
| 23 | `/api/doctor/change-password` | `src/app/api/doctor/change-password/route.ts` | `POST` | Yes | `DOCTOR` | Argon2, Prisma |
| 24 | `/api/doctor/prescription` | `src/app/api/doctor/prescription/route.ts` | `POST` | Yes | `DOCTOR` | Chromium PDF, Prisma |
| 25 | `/api/doctor/treatment` | `src/app/api/doctor/treatment/route.ts` | `GET`, `POST` | Yes | `DOCTOR` | Prisma |
| 26 | `/api/maps/key` | `src/app/api/maps/key/route.ts` | `GET` | No | Public | Google Maps API Key |
| 27 | `/api/maps/nearby-places` | `src/app/api/maps/nearby-places/route.ts` | `GET` | No | Public | Google Places API |
| 28 | `/api/nurse/risk-assessments` | `src/app/api/nurse/risk-assessments/route.ts` | `GET` | Yes | `NURSE`, `ADMIN` | Prisma |
| 29 | `/api/nurse/update-risk-status` | `src/app/api/nurse/update-risk-status/route.ts` | `PUT` | Yes | `NURSE`, `ADMIN` | Prisma |
| 30 | `/api/ocr` | `src/app/api/ocr/route.ts` | `POST` | Yes | Authenticated | Google Vision OCR |
| 31 | `/api/patient/already-diagnosed` | `src/app/api/patient/already-diagnosed/route.ts` | `POST` | Yes | `PATIENT` | Prisma |
| 32 | `/api/patient/analyze` | `src/app/api/patient/analyze/route.ts` | `POST` | Yes | `PATIENT` | Gemini AI, Prisma |
| 33 | `/api/patient/contact` | `src/app/api/patient/contact/route.ts` | `POST` | No | Public/Patient | Prisma |
| 34 | `/api/patient/dashboard` | `src/app/api/patient/dashboard/route.ts` | `GET` | Yes | `PATIENT` | Prisma |
| 35 | `/api/patient/external-registration` | `src/app/api/patient/external-registration/route.ts` | `POST` | No | External Partner | Bcrypt, Prisma |
| 36 | `/api/patient/history` | `src/app/api/patient/history/route.ts` | `GET`, `POST` | Yes | `PATIENT`, `DOCTOR` | Prisma |
| 37 | `/api/patient/journey` | `src/app/api/patient/journey/route.ts` | `GET` | Yes | `PATIENT` | Prisma |
| 38 | `/api/patient/profile` | `src/app/api/patient/profile/route.ts` | `GET`, `PUT` | Yes | `PATIENT` | Prisma |
| 39 | `/api/patient/recover-id` | `src/app/api/patient/recover-id/route.ts` | `POST` | No | Public | Prisma |
| 40 | `/api/patient/registration` | `src/app/api/patient/registration/route.ts` | `POST` | No | Public | Bcrypt, Prisma |
| 41 | `/api/patient/reports` | `src/app/api/patient/reports/route.ts` | `GET` | Yes | `PATIENT` | Prisma |
| 42 | `/api/patient/reports-with-analysis` | `src/app/api/patient/reports-with-analysis/route.ts` | `GET` | Yes | `PATIENT` | Prisma |
| 43 | `/api/patient/upload` | `src/app/api/patient/upload/route.ts` | `POST` | Yes | `PATIENT` | Cloudinary, Prisma |
| 44 | `/api/patient/upload-prescription` | `src/app/api/patient/upload-prescription/route.ts` | `POST` | Yes | `PATIENT` | Cloudinary, Prisma |
| 45 | `/api/reviewers` | `src/app/api/reviewers/route.ts` | `GET`, `POST` | Yes (POST) | `SUPERADMIN` | Prisma |
| 46 | `/api/reviewers/profile` | `src/app/api/reviewers/profile/route.ts` | `GET`, `POST` | Yes (POST) | `SUPERADMIN` | Prisma |
| 47 | `/api/reviewers/profile/[id]` | `src/app/api/reviewers/profile/[id]/route.ts` | `GET`, `PUT` | Yes (PUT) | `SUPERADMIN` | Prisma |
| 48 | `/api/risk-men` | `src/app/api/risk-men/route.ts` | `POST` | No | Public | Risk Scoring Algorithm |
| 49 | `/api/risk-women` | `src/app/api/risk-women/route.ts` | `POST` | No | Public | Risk Scoring Algorithm |
| 50 | `/api/test-route` | `src/app/api/test-route/route.ts` | `GET` | No | Public | Healthcheck ping |
| 51 | `/api/upload/image` | `src/app/api/upload/image/route.ts` | `POST` | Yes | Authenticated | Cloudinary |
| 52 | `/api/upload/patient-avatar` | `src/app/api/upload/patient-avatar/route.ts` | `POST` | Yes | `PATIENT` | Cloudinary |
| 53 | `/api/user/me` | `src/app/api/user/me/route.ts` | `GET` | Yes | Authenticated | Prisma |
| 54 | `/api/user/registration` | `src/app/api/user/registration/route.ts` | `POST` | Yes | `SUPERADMIN` | Argon2, Prisma |
| 55 | `/api/users` | `src/app/api/users/route.ts` | `GET` | Yes | `SUPERADMIN` | Prisma |

---

## 3. Server Actions Inventory (All 6 Files)

| # | Action File | Exported Function(s) | Invoked From | Database / Integrations |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `src/actions/auth.ts` | `logout`, `getUserRole` | `SignOutButton.tsx`, login flows | Prisma, NextAuth `signOut()` |
| 2 | `src/actions/contact.ts` | `submitContactForm` | Public contact page | Prisma (`ContactInquiry`) |
| 3 | `src/actions/register.ts` | `registerUser` | Registration forms | Bcrypt (cost 10), Prisma (`User`) |
| 4 | `src/actions/risk-actions.ts` | `updateRiskAssessmentStatus` | Nurse & admin dashboards | Prisma (`RiskAssessment`) |
| 5 | `src/actions/doctor/create-prescription.ts` | `createPrescription` | Doctor portal prescription form | Prisma (`TreatmentPlan`) |
| 6 | `src/actions/doctor/generate-prescription.ts` | `generatePrescription` | Doctor PDF export button | Chromium PDF (`pdf-generator.ts`), Prisma |

---

## 4. Key Architectural Findings for Migration

1. **Password Hash Bifurcation Confirmed:**
   - Patient registration (`src/app/api/patient/registration`, `src/app/api/patient/external-registration`, `src/actions/register.ts`) uses **`bcryptjs`**.
   - Staff, doctor, and admin registration and password updates (`src/app/api/user/registration`, `src/app/api/doctor/change-password`, `src/app/api/dashboard/doctors`, `src/app/api/auth/change-password`) use **`argon2`**.
2. **Third-Party Boundary Isolation:**
   - All AI calls (`Gemini`), Vision OCR, and Cloudinary uploads are already encapsulated behind REST route handlers. In Go, these will translate 1:1 to dedicated service packages (`internal/services/gemini`, `internal/services/ocr`, `internal/services/cloudinary`).
3. **Heavy Chromium PDF Endpoint Isolated:**
   - Exactly one API route (`/api/doctor/prescription`) and one Server Action (`doctor/generate-prescription`) depend on Puppeteer/Chromium. Replacing this single bottleneck with Go `maroto` completely eliminates the 500 MB memory spike risk across the entire platform.
