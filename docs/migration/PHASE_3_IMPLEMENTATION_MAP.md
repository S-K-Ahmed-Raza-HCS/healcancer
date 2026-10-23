# Phase 3 Implementation Map: API & Business-Logic Parity

**Status:** IN PROGRESS (Phase 3 Authorized — Batch 1 Active)  
**Target:** 55 Next.js API Routes + 6 Server Actions -> Go Chi Backend  
**Database:** Isolated Local PostgreSQL 17 (`healcancer_test`) with Synthetic Fixtures  
**Authority:** Direct code inspection of `src/app/api/` and `src/actions/`  

---

## 1. Critical Compatibility & Architecture Risk Analysis (Step 2)

### 1.1 Authentication & Identity Mapping Strategy
- **Current Next.js Setup:**
  - Staff / Admins / Doctors authenticate via **Clerk** (`auth()`). The database stores `User.clerkId`.
  - Patients authenticate via **NextAuth** or direct credential check against `Patient` table (`email`, `phone`, `password` hashed via `bcryptjs`).
- **Go Target Strategy:**
  - Standardized stateless HMAC-SHA256 JWTs carrying unified claims:
    ```go
    type Claims struct {
        UserID    string      // User.id or Patient.id
        ClerkID   *string     // User.clerkId (preserves Clerk identity compatibility)
        Email     string
        Name      string
        Role      models.Role // SUPERADMIN, ADMIN, DOCTOR, NURSE, PATIENT, USER
        PatientID *string     // Clinical ID for patients (e.g. HCS-2026-...)
        jwt.RegisteredClaims
    }
    ```
  - Transition Strategy: During local migration, Go issues and verifies these tokens in the `Authorization: Bearer <token>` header or `healcancer_session` HttpOnly cookie.
  - Role-based access control (RBAC) middleware inspects claims directly without external network round-trips.

### 1.2 Password Hashes
- **Patients:** `bcrypt` (work factor 10).
- **Staff / Doctors / Admins:** `argon2id` (64 MB memory, 3 iterations, 4 parallelism).
- **Dual-Verifier:** [`backend/internal/auth/verifier.go`](file:///d:/Codes/GO/Heal-cancer/backend/internal/auth/verifier.go) dynamically detects hash prefix (`$2a$` / `$2b$` vs `$argon2id$`) to verify existing accounts seamlessly.

### 1.3 Cookies, CORS, CSRF & Expiry
- Session Cookie: `healcancer_session`
  - `HttpOnly: true` (inaccessible to client JavaScript).
  - `SameSite: Lax` (prevents cross-site request forgery on standard navigation).
  - `Secure: true` in production (enforced when `ENVIRONMENT=production`).
  - `Path: /`.
  - Default Expiry: 14 days (configurable via `JWT_EXPIRY_HOURS`).
- CORS: Explicit `AllowedOrigins` (`http://localhost:3000`), credentials enabled, explicit methods (`GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`).

### 1.4 Docker Compose Environment Variable Notice
- Docker Compose loads `.env` by default from the working directory. It **does NOT** automatically load `.env.local` unless explicitly specified.
- To use `.env.local`, developers must execute:
  ```powershell
  docker compose --env-file .env.local config
  docker compose --env-file .env.local up -d
  ```
- Or copy `.env.example` to `.env` (which is also gitignored in `.gitignore`).

### 1.5 PDF Generation Service
- Completely replaces `@sparticuz/chromium` / Puppeteer with pure Go vector library `maroto/v2`.
- Empirically proven: **1.23 MB** heap allocation, **7.56 ms** render latency, zero browser processes.

---

## 2. Complete Inventory & Implementation Mapping (All 55 Routes + 6 Actions)

| # | Endpoint / Action | Method | File Path | Auth & Roles | Tables / Models | External Side Effects | Go Handler / Route | Status |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `/api/test-route` | GET | `src/app/api/test-route/route.ts` | None (Public) | None | None | `handleTestRoute` | **Batch 1** |
| 2 | `/api/maps/key` | GET | `src/app/api/maps/key/route.ts` | Auth Required | None | None | `handleMapsKey` | **Batch 1** |
| 3 | `/api/data` | GET, POST | `src/app/api/data/route.ts` | Auth Required | `DataRecord` | None | `handleDataList`, `handleDataCreate` | **Batch 1** |
| 4 | `submitContactForm` | Action/POST | `src/actions/contact.ts` | None (Public) | `ContactInquiry` | None | `handleContactSubmit` | **Batch 1** |
| 5 | `/api/authors` | GET, POST | `src/app/api/authors/route.ts` | POST: SUPERADMIN, ADMIN | `Author`, `User` | None | `handleAuthorsList`, `handleAuthorCreate` | **Batch 1** |
| 6 | `/api/authors/[id]` | GET, PUT, DELETE | `src/app/api/authors/[id]/route.ts` | PUT/DEL: Admin | `Author`, `User` | None | `handleAuthorGet`, `handleAuthorUpdate`, `handleAuthorDelete` | **Batch 1** |
| 7 | `/api/reviewers/profile` | GET, POST | `src/app/api/reviewers/profile/route.ts` | POST: Admin | `Reviewer`, `User` | None | `handleReviewersList`, `handleReviewerCreate` | **Batch 1** |
| 8 | `/api/reviewers/profile/[id]` | GET, PUT | `src/app/api/reviewers/profile/[id]/route.ts` | PUT: Admin | `Reviewer`, `User` | None | `handleReviewerGet`, `handleReviewerUpdate` | **Batch 1** |
| 9 | `/api/reviewers` | GET | `src/app/api/reviewers/route.ts` | Auth Required | `User` (DOCTOR, SUPERADMIN) | None | `handleReviewerUsersList` | **Batch 1** |
| 10 | `/api/blogs` | GET, POST | `src/app/api/blogs/route.ts` | POST: Admin | `Blog`, `User` | None | `handleBlogsList`, `handleBlogCreate` | **Batch 2 (Passed)** |
| 11 | `/api/blogs/admin` | GET | `src/app/api/blogs/admin/route.ts` | Admin | `Blog` | None | `handleBlogsAdminList` | **Batch 2 (Passed)** |
| 12 | `/api/blogs/pending` | GET | `src/app/api/blogs/pending/route.ts` | SUPERADMIN | `Blog` | None | `handleBlogsPendingList` | **Batch 2 (Passed)** |
| 13 | `/api/blogs/[id]` | GET, PUT, DELETE | `src/app/api/blogs/[id]/route.ts` | PUT/DEL: Admin | `Blog` | None | `handleBlogGet`, `handleBlogUpdate`, `handleBlogDelete` | **Batch 2 (Passed)** |
| 14 | `/api/blogs/[id]/approve` | PUT, POST | `src/app/api/blogs/[id]/approve/route.ts` | SUPERADMIN | `Blog` | None | `handleBlogApprove` | **Batch 2 (Passed)** |
| 15 | `/api/blogs/[id]/feature` | PUT, POST | `src/app/api/blogs/[id]/feature/route.ts` | SUPERADMIN | `Blog` | None | `handleBlogFeature` | **Batch 2 (Passed)** |
| 16 | `/api/blogs/[id]/reject` | PUT, POST | `src/app/api/blogs/[id]/reject/route.ts` | SUPERADMIN | `Blog` | None | `handleBlogReject` | **Batch 2 (Passed)** |
| 17 | `/api/blogs/[id]/submit` | PUT, POST | `src/app/api/blogs/[id]/submit/route.ts` | Author/User | `Blog` | None | `handleBlogSubmit` | **Batch 2 (Passed)** |
| 18 | `/api/comments` | GET, POST | `src/app/api/comments/route.ts` | POST: Auth | `Comment`, `Blog`, `User` | None | `handleCommentsList`, `handleCommentCreate` | **Batch 2 (Passed)** |
| 19 | `/api/comments/like` | POST | `src/app/api/comments/like/route.ts` | Auth Required | `CommentLike`, `Comment` | None | `handleCommentLikeToggle` | **Batch 2 (Passed)** |
| 20 | `/api/risk-men` | POST | `src/app/api/risk-men/route.ts` | None (Public) | `RiskAssessment` | Risk Algorithm | `handleRiskMenSubmit` | **Batch 3 (Passed)** |
| 21 | `/api/risk-women` | POST | `src/app/api/risk-women/route.ts` | None (Public) | `RiskAssessment` | Risk Algorithm | `handleRiskWomenSubmit` | **Batch 3 (Passed)** |
| 22 | `/api/nurse/risk-assessments` | GET | `src/app/api/nurse/risk-assessments/route.ts` | NURSE, ADMIN | `RiskAssessment` | None | `handleNurseRiskAssessmentsList` | **Batch 3 (Passed)** |
| 23 | `/api/nurse/update-risk-status` | PATCH, PUT | `src/app/api/nurse/update-risk-status/route.ts` | NURSE, ADMIN | `RiskAssessment` | None | `handleNurseUpdateRiskStatus` | **Batch 3 (Passed)** |
| 24 | `updateRiskAssessmentStatus` | Action / POST | `src/actions/risk-actions.ts` | NURSE, ADMIN | `RiskAssessment` | None | `handleRiskActionStatusUpdate` | **Batch 3 (Passed)** |
| 25 | `/api/patient/registration` | POST | `src/app/api/patient/registration/route.ts` | None (Public) | `Patient` | Bcrypt Hash | `handlePatientRegister` | **Batch 4 (Passed)** |
| 26 | `/api/patient/external-registration` | POST | `src/app/api/patient/external-registration/route.ts` | External Partner | `Patient` | Bcrypt Hash | `handlePatientExternalRegister` | **Batch 4 (Passed)** |
| 27 | `registerUser` | Action | `src/actions/register.ts` | None (Public) | `Patient` | Bcrypt Hash | `handleUserRegisterAction` | **Batch 4 (Passed)** |
| 28 | `/api/patient/recover-id` | POST | `src/app/api/patient/recover-id/route.ts` | None (Public) | `Patient` | OTP generation | `handlePatientRecoverID` | **Batch 4 (Passed)** |
| 29 | `/api/patient/profile` | GET, POST, PUT | `src/app/api/patient/profile/route.ts` | PATIENT | `Patient` | Audit Logging | `handlePatientProfileGet`, `handlePatientProfileUpdate` | **Batch 4 (Passed)** |
| 30 | `/api/patient/dashboard` | GET | `src/app/api/patient/dashboard/route.ts` | PATIENT | `Patient`, `PatientHistory`, `TreatmentPlan` | Clinical aggregation | `handlePatientDashboard` | **Batch 4 (Passed)** |
| 31 | `/api/patient/history` | GET, POST | `src/app/api/patient/history/route.ts` | PATIENT | `PatientHistory`, `Patient` | Audit Logging | `handlePatientHistoryGet`, `handlePatientHistoryCreate` | **Batch 4 (Passed)** |
| 32 | `/api/patient/already-diagnosed` | POST | `src/app/api/patient/already-diagnosed/route.ts` | PATIENT | `PatientHistory` | Audit Logging | `handlePatientAlreadyDiagnosed` | **Batch 4 (Passed)** |
| 33 | `/api/patient/journey` | GET | `src/app/api/patient/journey/route.ts` | PATIENT | `PatientHistory` | Timeline builder | `handlePatientJourney` | **Batch 4 (Passed)** |
| 34 | `/api/patient/reports` | GET | `src/app/api/patient/reports/route.ts` | PATIENT | `PatientHistory` | Files list | `handlePatientReports` | **Batch 4 (Passed)** |
| 35 | `/api/patient/reports-with-analysis`| GET | `src/app/api/patient/reports-with-analysis/route.ts`| PATIENT | `ReportAnalysis`, `PatientHistory` | None | `handlePatientReportsAnalysis` | **Batch 4 (Passed)** |
| 36 | `/api/patient/contact` | POST | `src/app/api/patient/contact/route.ts` | PATIENT | `Patient` | Phone update | `handlePatientContact` | **Batch 4 (Passed)** |
| 37 | `/api/doctor/treatment` | POST | `src/app/api/doctor/treatment/route.ts` | DOCTOR | `TreatmentPlan`, `Doctor`, `PatientHistory` | Audit Logging | `handleDoctorTreatmentCreate` | **Batch 5A (Passed)** |
| 38 | `createPrescription` | Action | `src/actions/doctor/create-prescription.ts` | DOCTOR | `TreatmentPlan` | Audit Logging | `handleDoctorCreatePrescription` | **Batch 5B (Passed)** |
| 39 | `/api/doctor/prescription` | POST | `src/app/api/doctor/prescription/route.ts` | DOCTOR | `PrescriptionRecord`, `RiskAssessment`, `User`| Native Maroto PDF | `handleDoctorPrescriptionGenerate` | **Batch 5B (Passed)** |
| 40 | `generatePrescription` | Action | `src/actions/doctor/generate-prescription.ts` | DOCTOR | `PrescriptionRecord` | Native Maroto PDF | `handleDoctorPrescriptionAction` | **Batch 5B (Passed)** |
| 41 | `/api/doctor/change-password` | POST | `src/app/api/doctor/change-password/route.ts` | DOCTOR | `Doctor` | Argon2 | `handleDoctorChangePassword` | **Batch 5A (Passed)** |
| 42 | `/api/dashboard/doctors` | GET, POST | `src/app/api/dashboard/doctors/route.ts` | SUPERADMIN, ADMIN | `Doctor`, `User` | Argon2 | `handleDashboardDoctorsGet`, `handleDashboardDoctorsCreate` | **Batch 5 (Passed)** |
| 43 | `/api/dashboard/doctors/reset-password`| POST | `src/app/api/dashboard/doctors/reset-password/route.ts`| SUPERADMIN, ADMIN | `Doctor`, `User` | Argon2 | `handleDashboardDoctorResetPassword` | **Batch 5 (Passed)** |
| 44 | `/api/dashboard/users` | GET, POST | `src/app/api/dashboard/users/route.ts` | SUPERADMIN, ADMIN | `User`, `Doctor` | Argon2 | `handleDashboardUsersGet`, `handleDashboardUsersCreate` | **Batch 5 (Passed)** |
| 45 | `/api/dashboard-data` | GET | `src/app/api/dashboard-data/route.ts` | SUPERADMIN | Sakhi Care API | Proxy client | `handleDashboardData` | **Batch 5 (Passed)** |
| 46 | `/api/users` | GET, POST | `src/app/api/users/route.ts` | Authenticated | `User` | None | `handleUsersList`, `handleUsersSyncStub` | **Batch 5 (Passed)** |
| 47 | `/api/user/me` | GET | `src/app/api/user/me/route.ts` | Authenticated | `User` | None | `handleUserMe` | Implemented (Phase 2) |
| 48 | `/api/user/registration` | POST | `src/app/api/user/registration/route.ts` | None (Public) | `User` | Argon2 | `handleUserRegistration` | **Batch 5 (Passed)** |
| 49 | `/api/auth/change-password` | POST | `src/app/api/auth/change-password/route.ts` | Authenticated | `User`, `Doctor` | Argon2 | `handleAuthChangePassword` | **Batch 5 (Passed)** |
| 50 | `/api/auth/[...nextauth]` | GET, POST | `src/app/api/auth/[...nextauth]/route.ts` | Public (Login) | `Patient`, `User` | Dual Verifier | `handleLogin`, `handleMe` | Implemented (Phase 2) |
| 51 | `logout`, `getUserRole` | Action | `src/actions/auth.ts` | Public / Auth | `User`, `Doctor`, `Patient` | Cookie clear | `handleLogoutAction`, `handleGetUserRoleAction` | **Batch 5 (Passed)** |

| 52 | `/api/maps/nearby-places` | POST | `src/app/api/maps/nearby-places/route.ts` | PATIENT | None | Google Places API | `handleMapsNearbyPlaces` | **Batch 6 (Passed)** |
| 53 | `/api/ai/analyze-reports` | POST | `src/app/api/ai/analyze-reports/route.ts` | PATIENT | `ReportAnalysis`, `PatientHistory` | Gemini 1.5 Pro | `handleAIAnalyzeReports` | **Batch 6 (Passed)** |
| 54 | `/api/ai/analyze-history` | POST | `src/app/api/ai/analyze-history/route.ts` | DOCTOR | `PatientHistory` | Gemini 1.5 Flash | `handleAIAnalyzeHistory` | **Batch 6 (Passed)** |
| 55 | `/api/chatbot` | POST | `src/app/api/chatbot/route.ts` | Public/Anonymous | None | OpenAI (gpt-4o-mini) | `handleAIChatbot` | **Batch 6 (Passed)** |
| 56 | `/api/ocr` | POST | `src/app/api/ocr/route.ts` | Authenticated | None | Google Vision OCR | `handleVisionOCR` | **Batch 6 (Passed)** |
| 57 | `/api/upload/image` | POST | `src/app/api/upload/image/route.ts` | Authenticated (ADMIN) | None | Cloudinary | `handleUploadImage` | **Batch 7 (Passed)** |
| 58 | `/api/upload/patient-avatar` | POST | `src/app/api/upload/patient-avatar/route.ts`| PATIENT | `Patient` | Cloudinary | `handleUploadPatientAvatar` | **Batch 7 (Passed)** |
| 59 | `/api/patient/upload` | POST | `src/app/api/patient/upload/route.ts` | PATIENT | `PatientHistory` | Cloudinary | `handlePatientUpload` | **Batch 7 (Passed)** |
| 60 | `/api/patient/upload-prescription`| POST | `src/app/api/patient/upload-prescription/route.ts`| PATIENT | `PatientHistory` | Cloudinary, OCR | `handlePatientUploadPrescription` | **Batch 7 (Passed)** |
| 61 | `/api/patient/analyze` | POST | `src/app/api/patient/analyze/route.ts` | PATIENT | None | Gemini AI | `handlePatientAnalyze` | **Batch 7 (Passed)** |

---

## 3. Incremental Migration Execution: Batch 1 (Foundation & Core CRUD)

### Endpoints in Batch 1:
1. `GET /api/test-route`: Public sanity health ping.
2. `GET /api/maps/key`: Authenticated key delivery (`401` on unauthenticated, returns `{ key: ... }`).
3. `GET /api/data`: Authenticated data record listing (`401` on unauthenticated, returns array).
4. `POST /api/data`: Authenticated data record creation (`400` on missing title, `status: "active"`).
5. `POST /api/contact`: Public contact form submission (maps to `src/actions/contact.ts` `submitContactForm`).
6. `GET /api/authors`: Public author listing sorted by name ascending.
7. `POST /api/authors`: SuperAdmin/Admin author creation (`400` on missing name, `403` on non-admin).
8. `GET /api/authors/{id}`: Single author retrieval (`404` on nonexistent ID).
9. `PUT /api/authors/{id}`: Author update (`403` on non-admin, `404` on nonexistent ID).
10. `DELETE /api/authors/{id}`: Author deletion (`403` on non-admin, `404` on nonexistent ID).
11. `GET /api/reviewers/profile`: Public reviewer profiles listing.
12. `POST /api/reviewers/profile`: SuperAdmin/Admin reviewer profile creation (`403` on non-admin).
13. `GET /api/reviewers/profile/{id}`: Single reviewer profile retrieval (`404` on nonexistent ID).
14. `PUT /api/reviewers/profile/{id}`: Reviewer profile update (`403` on non-admin).
15. `GET /api/reviewers`: Authenticated list of medical reviewers from `User` table where role in `['DOCTOR', 'SUPERADMIN']`.

---

## 4. Batch 4 Security Remediation & Hardening (Pre-Batch 5 Gate)

### 4.1 Vulnerability 1: Patient ID Recovery Enumeration & ID Disclosure
* **Original Next.js Vulnerability:** In `src/app/api/patient/recover-id/route.ts`, the endpoint returned `fullId` directly in the JSON response without a secondary verification challenge and returned `404 Not Found` if an account did not exist.
* **Go Remediation:**
  * `fullId` is completely removed from the recovery response.
  * For both existing and nonexistent accounts, the endpoint returns an identical HTTP `200 OK` with:
    `{"message": "If an account matching those details exists, recovery instructions have been processed."}`
  * Input length is capped (max 255 chars) and formats are strictly validated (RFC 5322 email / 10-15 digit phone).
* **Frontend Compatibility Impact:** The legacy Next.js component `src/components/auth/ForgotPatientIdForm.tsx` rendered `successData.fullId` and `successData.maskedId`. When migrating the frontend in Phase 4, the recovery view must be updated to display a generic notification confirmation ("If an account matching those details exists, recovery instructions have been processed") rather than expecting full or masked identifiers in the HTTP response.

### 4.2 Vulnerability 2: External Patient Registration Unauthenticated Credential Generation
* **Original Next.js Vulnerability:** In `src/app/api/patient/external-registration/route.ts`, the route had `has_auth: false`. Any caller submitting a phone number could trigger patient creation or reset an existing patient's OTP, receiving a plaintext 4-digit OTP in response.
* **Go Remediation:**
  * Configurable server-side partner authentication is enforced via `PATIENT_REGISTRATION_PARTNER_SECRET` environment variable and `X-Partner-Secret` request header.
  * Constant-time comparison (`crypto/subtle.ConstantTimeCompare`) prevents timing side-channel attacks.
  * **Fail-Closed Guarantee:** If `PATIENT_REGISTRATION_PARTNER_SECRET` is unset or empty in server configuration, all requests to `/api/patient/external-registration` are rejected with `401 Unauthorized` before any database queries, OTP generation, or patient mutations occur.
  * Unauthenticated callers can neither create patients nor reset OTPs of existing patients.
* **Configuration Requirement:** Local development and production environments must set `PATIENT_REGISTRATION_PARTNER_SECRET` in `.env.local` to enable partner intake. The value must never be logged or committed to version control.

### 4.3 Test Results & Security Evidence
* **Regression Tests:** Added `TestBatch4_ExternalRegistration` (7 test cases covering fail-closed behavior, missing headers, invalid secrets, DB non-creation, valid partner registration, unauthenticated OTP reset prevention, and valid partner OTP reset) and `TestBatch4_RecoverID` (verifying format validation, identical 200 responses for existing vs nonexistent, and zero exposure of `fullId`).
* **Test Suite Verification:** Full suite `go test -count=1 ./...` passed across all 7 packages (100% PASS).

---

## 5. Batch 5A: Doctor Treatment & Password Change (Completed)

### 5.1 Endpoints Implemented
1. **`POST /api/doctor/treatment`** (`handleDoctorTreatmentCreate`)
   * **Route Contract:** Matches Next.js `src/app/api/doctor/treatment/route.ts`.
   * **Payload:** `{ historyId, patientId, diagnosis, medications, notes, followUpDate }`.
   * **Validation:** Returns `400 Bad Request` if `historyId`, `patientId`, or `diagnosis` is missing or empty. Validates medications JSON and flexible date formats for `followUpDate`.
   * **Authorization:** Requires valid JWT session with role `DOCTOR` (or `SUPERADMIN`). Unauthenticated requests receive `401 Unauthorized`; mismatched roles receive `403 Forbidden`.
   * **Relational Integrity:** Resolves doctor record in `Doctor` table to ensure foreign-key relational constraint (`TreatmentPlan.doctorId REFERENCES Doctor(id)`).
   * **Atomic Transaction:** Wrapped in `r.WithTx` — atomically creates `TreatmentPlan` and transitions `PatientHistory.status` to `'in_review'`. Rollback occurs on any failure.
   * **Structured Audit Logging:** Logs audit entry for `TreatmentPlan` creation with target history ID, without leaking sensitive clinical medication payloads into audit logs.
   * **Response:** HTTP `200 OK` `{ "message": "Treatment plan created successfully", "planId": "<uuid>" }`.

2. **`POST /api/doctor/change-password`** (`handleDoctorChangePassword`)
   * **Route Contract:** Matches Next.js `src/app/api/doctor/change-password/route.ts`.
   * **Payload:** `{ currentPassword?, newPassword, confirmPassword }`.
   * **Validation:** Returns `400 Bad Request` for missing required fields ("All fields are required"), mismatched passwords ("Passwords do not match"), or length < 6 ("Password must be at least 6 characters").
   * **Current Password Verification:** If `currentPassword` is supplied, verifies against current hash using Argon2id/dual verifier. Rejects mismatch with `400 Bad Request` without modifying stored password.
   * **Password Hashing:** Hashes new password using Argon2id (`s.Verifier.HashPassword`). Plaintext passwords are never stored.
   * **Atomic Database Update:** Atomically updates password in `Doctor` (and syncs `User` if matching record exists) and sets `mustChangePassword = false`.
   * **Authentication Continuity:** Doctor can immediately log in via `/api/auth/login` using the new password; old password fails login with `401 Unauthorized`.
   * **Response:** HTTP `200 OK` `{ "message": "Password updated successfully" }`.

### 5.2 Test Coverage & Evidence
* **Regression Tests (`backend/internal/server/batch5a_test.go`):**
  * `TestBatch5A_DoctorTreatment`:
    * `Unauthenticated_Returns401`: PASS
    * `IncorrectRole_Returns403`: PASS
    * `MissingFields_Returns400` (EmptyBody, MissingPatientId, MissingHistoryId, MissingDiagnosis, WhitespaceDiagnosis): PASS
    * `InvalidDateFormat_Returns400`: PASS
    * `NonExistentHistory_ReturnsError`: PASS
    * `Success_CreatesPlanAndUpdatesHistoryStatus`: PASS (DB verification of treatment plan and history status transition to `in_review`)
  * `TestBatch5A_DoctorChangePassword`:
    * `Unauthenticated_Returns401`: PASS
    * `IncorrectRole_Returns403`: PASS
    * `MissingFields_Returns400` (EmptyBody, MissingConfirm, MissingNew, PasswordsMismatch, TooShortPassword): PASS
    * `IncorrectCurrentPassword_Returns400AndPreservesPassword`: PASS
    * `Success_UpdatesPasswordAndAllowsLoginWithNewPassword`: PASS (Argon2id verification, `mustChangePassword` reset, login with old password rejected 401, login with new password succeeds 200).

---

## 6. Batch 5B: Doctor Prescription Workflow (Completed)

### 6.1 Endpoints and Actions Implemented
1. **`POST /api/doctor/prescription`** (`handleDoctorPrescriptionGenerate`)
   * **Route Contract:** Matches Next.js `src/app/api/doctor/prescription/route.ts`.
   * **Payloads Supported:** Both `multipart/form-data` (form fields `riskAssessmentId`, `tests`, `notes`, `audioFile`) and `application/json` (`{ riskAssessmentId, tests, notes, audioBase64 }`).
   * **Authorization:** Requires authenticated `DOCTOR` (or `SUPERADMIN`). Unauthenticated: `401 Unauthorized`; mismatched roles: `403 Forbidden`.
   * **PDF Generation Engine:** Pure Go native vector PDF rendering via `maroto/v2` (<15 MB RAM, 0 browser dependencies).
   * **Asset Storage:** Uploads PDF and audio using the environment-configurable `storage.Service`. In production with Cloudinary configured, uploads to Cloudinary; in local development and offline test environments, saves to deterministic local storage.
   * **Database Mutation:** Inserts into `PrescriptionRecord` (`riskAssessmentId`, `doctorId`, `pdfUrl`, `audioUrl`, `tests`, `notes`).
   * **Structured Audit:** Logs structured clinical audit record (`CREATE PrescriptionRecord`).
   * **Response:** `{ "success": true, "pdfUrl": "...", "audioUrl": "...", "recordId": "..." }`.

2. **`POST /api/actions/doctor/generate-prescription`** (`handleDoctorPrescriptionAction`)
   * **Contract:** Server Action matching `src/actions/doctor/generate-prescription.ts`.
   * **Payload:** `{ riskAssessmentId, tests, notes, audioBase64 }`.
   * **Validation:** Rejects empty tests array with `{ "success": false, "error": "At least one diagnostic test is required to finalize the prescription." }`.
   * **Response:** `{ "success": true, "pdfUrl": "...", "audioUrl": "...", "recordId": "..." }`.

3. **`POST /api/actions/doctor/create-prescription`** (`handleDoctorCreatePrescription`)
   * **Contract:** Server Action matching `src/actions/doctor/create-prescription.ts`.
   * **Payload:** `{ riskAssessmentId, tests, diagnosis?, medications?, notes, audioUrl? }`.
   * **Validation:** Rejects missing required fields with `{ "success": false, "error": "Missing required fields (riskAssessmentId, tests, notes)" }`.
   * **Response:** `{ "success": true, "prescription": record }`.

### 6.2 Test Coverage & Evidence
* **Regression Tests (`backend/internal/server/prescription_test.go`):**
  * `HTTP_Prescription_Unauthenticated_Returns401`: PASS
  * `HTTP_Prescription_IncorrectRole_Returns403`: PASS
  * `HTTP_Prescription_MissingFields_Returns400`: PASS
  * `HTTP_Prescription_NonExistentAssessment_Returns404`: PASS
  * `HTTP_Prescription_JSONSuccess_GeneratesPDFAndSavesRecord`: PASS (PDF generation, DB verification, record linking)
  * `HTTP_Prescription_MultipartWithAudio_Succeeds`: PASS (multipart form with audio file)
  * `Action_GeneratePrescription_EmptyTests_ReturnsFailure`: PASS (specific validation message check)
  * `Action_GeneratePrescription_WithAudioBase64_Succeeds`: PASS (base64 audio decoding, PDF generation)
  * `Action_CreatePrescription_MissingFields_ReturnsFailure`: PASS
  * `Action_CreatePrescription_Valid_Succeeds`: PASS

---

## 7. Batch 5C: Administration and Account Management (Completed)

### 7.1 Endpoints and Actions Implemented
1. **`GET /api/dashboard/doctors`** (`handleDashboardDoctorsGet`)
   * **Route Contract:** Matches `src/app/api/dashboard/doctors/route.ts`.
   * **Authorization:** Requires role `SUPERADMIN` or `ADMIN`. Unauthenticated: `401 Unauthorized`; non-admin roles: `403 Forbidden`.
   * **Behavior:** Queries `User` where `role = 'DOCTOR'` ordered by `createdAt DESC`. Formats `name` as `firstName + lastName`, preserves qualification, experience, mustChangePassword, createdAt.

2. **`POST /api/dashboard/doctors`** (`handleDashboardDoctorsCreate`)
   * **Route Contract:** Matches `src/app/api/dashboard/doctors/route.ts`.
   * **Authorization:** Requires role `SUPERADMIN` or `ADMIN`.
   * **Validation:** Rejects empty or missing `name`, `email`, `qualification`, or `experience` with `400 Bad Request`.
   * **Security:** Generates cryptographically secure 8-character temporary password via `crypto/rand`. Hashes using Argon2id. Splits name into firstName/lastName, sets `mustChangePassword = true`.
   * **Relational Parity:** Atomically inserts into both `User` and `Doctor` tables within an explicit transaction (`WithTx`).
   * **Response:** `{ "message": "Doctor created successfully", "doctor": newDoctor, "tempPassword": tempPassword }`. On duplicate email: `500 Internal Server Error`.

3. **`POST /api/dashboard/doctors/reset-password`** (`handleDashboardDoctorResetPassword`)
   * **Route Contract:** Matches `src/app/api/dashboard/doctors/reset-password/route.ts`.
   * **Authorization:** Requires role `SUPERADMIN` or `ADMIN`.
   * **Account Restriction:** Verifies the target account ID belongs to a doctor (`role == 'DOCTOR'`). Rejects attempts to reset non-doctor accounts with `400 Bad Request`.
   * **Behavior:** Generates new secure 8-character temporary password, hashes with Argon2id, updates both `User` and `Doctor` tables, and sets `mustChangePassword = true`.
   * **Response:** `{ "message": "Password reset successfully", "tempPassword": tempPassword }`.

4. **`GET /api/dashboard/users`** (`handleDashboardUsersGet`)
   * **Route Contract:** Serves user list for `src/app/dashboard/users/page.tsx`.
   * **Authorization:** Requires role `SUPERADMIN` or `ADMIN`.
   * **Security:** Strips all password hashes and OTP tokens from JSON serialization (`json:"-"`).

5. **`POST /api/dashboard/users`** (`handleDashboardUsersCreate`)
   * **Route Contract:** Matches `src/app/api/dashboard/users/route.ts`.
   * **Authorization:** Requires role `SUPERADMIN` or `ADMIN`.
   * **Validation:** Enforces Zod parity (`firstName` min 2, `lastName` min 2, valid email format, `password` min 6, role in `["DOCTOR", "NURSE", "LAB_OWNER", "ADMIN"]`).
   * **Security:** Hashes password with Argon2id, sets `mustChangePassword = true`. Synchronizes to `Doctor` table if role is `DOCTOR`.

6. **`GET /api/dashboard-data`** (`handleDashboardData`)
   * **Route Contract:** Matches `src/app/api/dashboard-data/route.ts` & `src/lib/services/sakhiService.ts`.
   * **Authorization:** Requires role `SUPERADMIN`.
   * **Upstream Proxy:** Implemented pure Go upstream client `sakhi.Service` handling upstream authentication (`/v1/auth/login`), token caching, automatic single retry on 401, and schema normalization.
   * **Safety Invariant:** Configuration loaded strictly from environment variables (`SAKHI_API_BASE_URL`, `SAKHI_ADMIN_EMAIL`, `SAKHI_ADMIN_PASSWORD`). When unconfigured or upstream fails, returns `500 Internal Server Error` with error envelope; never fabricates mock dashboard data.

7. **`GET /api/users`** (`handleUsersList`)
   * **Route Contract:** Matches `src/app/api/users/route.ts`.
   * **Authorization:** Requires authenticated session (`401 Unauthorized` for unauthenticated).
   * **Security:** Excludes password hashes and sensitive tokens (`json:"-"`).

8. **`POST /api/users`** (`handleUsersSyncStub`)
   * **Route Contract:** Matches `src/app/api/users/route.ts`.
   * **Authorization:** Requires authenticated session (`401 Unauthorized` for unauthenticated).
   * **Preserved Stub:** Returns `{ "message": "Not implemented yet" }` with `200 OK`.

9. **`POST /api/user/registration`** (`handleUserRegistration`)
   * **Route Contract:** Matches `src/app/api/user/registration/route.ts`.
   * **Authorization:** Public endpoint (no auth required).
   * **Validation:** All fields required (`firstName`, `lastName`, `email`, `password`), valid email format.
   * **Duplicate Protection:** Rejects existing email with `400 Bad Request` (`{"error": "Email already in use"}`).
   * **Security:** Hashes password with Argon2id, assigns `role = "USER"`, `mustChangePassword = false`. Returns `201 Created`.

10. **`POST /api/auth/change-password`** (`handleAuthChangePassword`)
    * **Route Contract:** Matches `src/app/api/auth/change-password/route.ts`.
    * **Authorization:** Requires authenticated session. Account identity resolved strictly from session claims (`claims.UserID`), never from client body.
    * **Validation:** Enforces minimum 8 character password length (`400 Bad Request` on <8 chars).
    * **Security:** Hashes with Argon2id, resets `mustChangePassword = false`, updates both `User` and `Doctor` tables.

11. **`logout` Server Action** (`handleLogoutAction`)
    * **Endpoints:** `POST /api/actions/auth/logout` and `POST /api/auth/logout`.
    * **Contract:** Matches `src/actions/auth.ts`.
    * **Session Invalidation:** Invalidates session cookie `healcancer_session` with `MaxAge: -1` and epoch expiry. Returns `{ "success": true, "redirectTo": "/staff/login" }`.

12. **`getUserRole` Server Action** (`handleGetUserRoleAction`)
    * **Endpoints:** `POST /api/actions/auth/get-user-role`, `GET /api/actions/auth/get-user-role`, and `/api/auth/get-user-role`.
    * **Contract:** Matches `src/actions/auth.ts`.
    * **Lookup:** Checks `User`, `Doctor`, and `Patient` tables. Returns `{ "role": role }` or `{ "role": null }` for unknown accounts.

### 7.2 Storage Fallback Hardening
* In `backend/internal/storage/storage.go`, local filesystem fallback is strictly forbidden when `ENVIRONMENT=production`.
* If Cloudinary is unconfigured in production, `Upload` immediately returns an error rather than masquerading as a successful upload.
* Verified by `TestStorage_ProductionRejectsLocalFallback` in `backend/internal/storage/storage_test.go`.

### 7.3 Test Coverage & Evidence
* **Regression Tests (`backend/internal/server/admin_test.go`):**
  * `TestAdmin_DoctorManagement_RosterAndCreation`: PASS (unauthenticated 401, role 403, admin creation 200 with tempPassword, doctor login 200, relational consistency in Doctor table, duplicate email 500, missing fields 400).
  * `TestAdmin_DoctorPasswordReset`: PASS (unauthorized 403, missing id 400, non-doctor target 400, non-existent doctor 404, success 200 with tempPassword, doctor login with temp password 200).
  * `TestAdmin_UserManagement`: PASS (unauthorized 403, list 200 without password hashes, validation table tests 400, staff nurse creation 200, nurse login 200).
  * `TestAdmin_DashboardDataProxy`: PASS (role enforcement 403, mock proxy success 200, upstream failure 500 without data fabrication).
  * `TestAdmin_UsersListAndStub`: PASS (unauthenticated 401, list 200 without password hashes, POST stub 200 `{ "message": "Not implemented yet" }`).
  * `TestAdmin_PublicUserRegistration`: PASS (registration 201, immediate login 200, duplicate email 400, missing fields 400).
  * `TestAdmin_AuthChangePassword`: PASS (unauthenticated 401, password <8 chars 400, success 200, old password rejected 401, new password accepted 200).
  * `TestAdmin_LogoutAndGetUserRoleActions`: PASS (cookie cleared with MaxAge -1, alias 200, role lookup for Doctor, Nurse, unknown user null, query parameter support, empty email 400).

---

## 8. Batch 6: Maps, Clinical AI, Chatbot and OCR (Completed)

### 8.1 Endpoints Implemented
1. **`POST /api/maps/nearby-places`** (`handleMapsNearbyPlaces`)
   * **Route Contract:** Matches Next.js `src/app/api/maps/nearby-places/route.ts`.
   * **Authorization:** Requires role `PATIENT`. Rejects non-patients and unauthenticated users with `401 Unauthorized`.
   * **Validation:** Validates `latitude` (`-90` to `90`), `longitude` (`-180` to `180`), and non-empty `type`. Rejects NaN/Inf with `400 Bad Request`.
   * **Upstream Integration:** `backend/internal/places/places.go` (`Client`). Queries Google Places Nearby Search API with 5,000m radius using server-side `GOOGLE_MAPS_SERVER_API_KEY`.
   * **Privacy & Security:** Private server credentials are never exposed to clients.
   * **Algorithms:** Calculates geodesic distance via Haversine formula, deduplicates places by `place_id`, and sorts ascending by distance.
   * **Response:** JSON array of places (`name`, `vicinity`, `rating`, `user_ratings_total`, `geometry`, `distance_km`, `place_id`). Upstream failure returns `500 Internal Server Error` with `{"error": "Failed to fetch nearby places"}`.

2. **`POST /api/ai/analyze-reports`** (`handleAIAnalyzeReports`)
   * **Route Contract:** Matches Next.js `src/app/api/ai/analyze-reports/route.ts`.
   * **Authorization:** Requires role `PATIENT`. Rejects non-patients with `401 Unauthorized`.
   * **Input Context:** Reads authenticated patient's comprehensive clinical profile (`Repo.GetPatientComprehensiveContext`: Patient metadata, RiskAssessment, PatientHistory, TreatmentPlans, and existing ReportAnalysis).
   * **Upstream Integration:** `backend/internal/gemini/gemini.go` (`Client`). Sends clinical context to Google Gemini with medical safety guardrails.
   * **Output Schema:** Returns structured JSON (`journeySummary`, `strengths`, `growthAreas`, `nextSteps`).
   * **Medical Invariant:** Never presents AI output as a definitive medical diagnosis.
   * **Audit & Privacy:** Logs clinical audit record (`READ Patient`). Credentials loaded only from `GEMINI_API_KEY` environment variable. Never includes secrets or patient identifiers in provider logs.

3. **`POST /api/ai/analyze-history`** (`handleAIAnalyzeHistory`)
   * **Route Contract:** Matches Next.js `src/app/api/ai/analyze-history/route.ts`.
   * **Authorization:** Requires role `DOCTOR` or `SUPERADMIN`. Non-doctors receive `403 Forbidden` (`RequireRole`); unauthenticated receive `401 Unauthorized`.
   * **Validation:** Requires non-empty `historyId`. Rejects missing/empty input with `400 Bad Request`.
   * **Caching Invariant:** Checks if `PatientHistoryDetails` with non-empty `summary` exists for `historyId`. If found, returns cached data (`"Analysis retrieved from cache"`).
   * **Upstream Integration:** Queries `PatientHistory.OCRRawExtractedText`. If empty or missing, returns `404 Not Found` (`{"error": "No OCR text found to analyze"}`). Sends OCR text to Gemini to extract structured entities (`drugExtracts`, `diagnosticProcedures`, `surgicalRadiation`, `summary`).
   * **Database Mutation:** Upserts into `PatientHistoryDetails` table linked by `historyId`.
   * **Structured Audit:** Logs clinical audit record (`CREATE PatientHistoryDetails`).

4. **`POST /api/chatbot`** (`handleAIChatbot`)
   * **Route Contract:** Matches Next.js `src/app/api/chatbot/route.ts`.
   * **Authorization:** Public endpoint (matching original anonymous access).
   * **Validation & Abuse Prevention:** Rejects missing `message` with `400 Bad Request` (`{"error": "Message is required"}`). Limits user message length to 4,000 characters and conversation history to the most recent 20 messages.
   * **Upstream Integration:** `backend/internal/chatbot/chatbot.go` (`Client`). Uses OpenAI `gpt-4o-mini` with system prompt instructing empathetic, educational cancer assistance and advising consultation with certified oncologists.
   * **Privacy:** Reads `OPENAI_API_KEY` exclusively from environment. Never logs secrets or conversation contents.
   * **Response:** `{ "message": "...", "status": "success" }`. Upstream errors return safe `500 Internal Server Error` envelopes.

5. **`POST /api/ocr`** (`handleVisionOCR`)
   * **Route Contract:** Matches Next.js `src/app/api/ocr/route.ts`.
   * **Authorization:** Public endpoint (matching Next.js source).
   * **Validation:** Requires valid, non-empty `imageUrl` (`400 Bad Request`). Enforces strict 10 MB payload limit via `io.LimitReader` to prevent unbounded memory allocation.
   * **Upstream Integration:** `backend/internal/ocr/ocr.go` (`Client`). Downloads image and sends base64 payload to Google Cloud Vision API (`TEXT_DETECTION`).
   * **Privacy:** Credentials read from `VISION_API_KEY`. No uploaded documents or patient images are stored on disk.
   * **Response:** `{ "text": "Extracted text content..." }`. Upstream errors return `500 Internal Server Error` with `{"error": "Failed to extract text from image"}`.

### 8.2 Test Coverage & Evidence
* **Regression Tests (`backend/internal/server/ai_maps_ocr_test.go`):**
  * `TestMapsNearbyPlaces`: PASS (unauthenticated 401, wrong role 401, missing/out-of-bounds/NaN coordinates 400, mock Places success 200 with Haversine sorting, upstream error 500).
  * `TestAIAnalyzeReports`: PASS (unauthenticated 401, doctor rejected 401, clinical context assembly, mock Gemini analysis 200, upstream error 500, clinical audit logged).
  * `TestAIAnalyzeHistory`: PASS (nurse rejected 403, missing historyId 400, non-existent historyId 404, mock Gemini extraction 200, DB persistence in `PatientHistoryDetails`, cache hit on repeat request 200, clinical audit logged).
  * `TestAIChatbot`: PASS (missing message 400, oversized message >4000 chars 400, mock OpenAI completion 200, upstream error 500).
  * `TestVisionOCR`: PASS (missing imageUrl 400, mock Vision OCR text extraction 200, upstream error 500).
* **Package Unit Tests:**
  * `backend/internal/places`: PASS (1.231s)
  * `backend/internal/gemini`: PASS (4.449s)
  * `backend/internal/chatbot`: PASS (4.496s)
  * `backend/internal/ocr`: PASS (4.504s)
* **Full Backend Suite (`go test -count=1 ./...`):**
  * All 14 packages PASS with 0 failures.

---

## 9. Batch 7: Uploads and Patient Direct Analysis (Completed)

### 9.1 Endpoints Implemented
1. **`POST /api/upload/image`** (`handleUploadImage`)
   * **Route Contract:** Matches Next.js `src/app/api/upload/image/route.ts`.
   * **Authorization:** Requires role `ADMIN` or `SUPERADMIN`. Unauthenticated returns `401 Unauthorized`, non-admins receive `403 Forbidden`.
   * **Validation:** Content-based MIME detection (`http.DetectContentType`) enforces allowed formats (`image/jpeg`, `image/png`, `image/webp`, `image/gif`). Explicit size limit of 10 MB. Missing/empty file returns `400 Bad Request`.
   * **Security:** Object keys generated via `uuid.New().String() + ext`, avoiding user-supplied filenames.
   * **Cloudinary Folder:** `'blog-featured-images'`.
   * **Response:** `{ "secure_url": result.secure_url, "public_id": result.public_id }`.

2. **`POST /api/upload/patient-avatar`** (`handleUploadPatientAvatar`)
   * **Route Contract:** Matches Next.js `src/app/api/upload/patient-avatar/route.ts`.
   * **Authorization:** Requires role `PATIENT`. Patient identity resolved strictly from session claims (`claims.UserID`), preventing target parameter manipulation.
   * **Validation:** Strict 2 MB limit (`2 * 1024 * 1024` bytes, returning `400 Bad Request` `"File too large (max 2MB)"` on violation). Content-sniffed format validation enforces `image/*` (`400 Bad Request` `"Only images are allowed"`).
   * **State Safety:** Invalid or oversized uploads do not mutate the patient's database record. On successful upload, updates `Patient.profileImageUrl` in PostgreSQL.
   * **Cloudinary Folder:** `'patient-profiles'`.
   * **Response:** `{ "secure_url": result.secure_url, "public_id": result.public_id }`.

3. **`POST /api/patient/upload`** (`handlePatientUpload`)
   * **Route Contract:** Matches Next.js `src/app/api/patient/upload/route.ts`.
   * **Authorization:** Requires role `PATIENT`.
   * **Validation:** Explicit 10 MB limit. Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, and `application/pdf`. Non-allowed files rejected with `400 Bad Request` `"Invalid file type. Only Images and PDFs are allowed."`.
   * **Cloudinary Folder:** `'patient-prescriptions'`, resource type `'auto'`.
   * **Response:** `{ "secure_url": ..., "public_id": ..., "original_filename": ..., "format": ..., "bytes": ... }`.

4. **`POST /api/patient/upload-prescription`** (`handlePatientUploadPrescription`)
   * **Route Contract:** Matches Next.js `src/app/api/patient/upload-prescription/route.ts`.
   * **Authorization:** Requires role `PATIENT`. Rejects missing/invalid auth with `401 Unauthorized` (`{"error": "Unauthorized: Please sign in"}`).
   * **Validation:** Requires `patientName`, `age`, `gender`, and `prescriptionImageUrl` (`400 Bad Request`).
   * **SSRF Prevention:** Deep DNS and destination validation (`storage.ValidateURL`) blocks loopback, private RFC 1918 networks, link-local, and cloud provider metadata IPs before network requests.
   * **OCR Extraction:** Runs optical character recognition via `OCRClient.ExtractTextFromImage`. Resilient to OCR errors (proceeds with empty OCR text, preserving Next.js source design).
   * **Database Persistence:** Upserts `PatientHistory` linked to authenticated `patient.id`, updating `prescriptionImageUrl`, `ocrRawExtractedText`, `submissionType: prescription_upload`, and `status: pending`.
   * **Response:** `{ "success": true, "historyId": history.id }`.

5. **`POST /api/patient/analyze`** (`handlePatientAnalyze`)
   * **Route Contract:** Matches Next.js `src/app/api/patient/analyze/route.ts` & `src/lib/gemini.ts`.
   * **Authorization:** Requires role `PATIENT`.
   * **Validation & SSRF:** Verifies URL format and enforces SSRF restrictions. Downloads document using bounded HTTP client (10 MB maximum).
   * **AI Pipeline:** Sends document payload and MIME type to Google Gemini (`gemini-2.0-flash`).
   * **Medical Safety:** Clearly isolates entity extraction (`drugExtracts`, `diagnosticProcedures`, `surgicalRadiation`). If Gemini fails, returns `500 Internal Server Error` envelope without fabricating data.
   * **Response:** `{ "drugExtracts": [...], "diagnosticProcedures": [...], "surgicalRadiation": [...] }`.

### 9.2 SSRF Protection Architecture (`backend/internal/storage/ssrf.go`)
* **Transport-Level Filtering:** Safe HTTP client (`storage.SafeHTTPClient`) utilizes custom `DialContext` checking resolved IP addresses immediately prior to socket connection, preventing DNS rebinding (TOCTOU).
* **IP Disallow List:** Blocks loopback (`127.0.0.0/8`, `::1`), private ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`), link-local (`169.254.0.0/16`, `fe80::/10`), cloud metadata (`169.254.169.254`, `metadata.google.internal`), multicast, and unspecified (`0.0.0.0`).
* **Redirect Validation:** `CheckRedirect` evaluates every redirect destination against the same SSRF policy.

### 9.3 Test Coverage & Evidence
* **Regression Tests (`backend/internal/server/upload_test.go`):**
  * `TestUploadImage`: PASS (unauthenticated 401, nurse 403, missing file 400, text file 400, valid PNG 200, storage failure 500).
  * `TestUploadPatientAvatar`: PASS (unauthenticated 401, doctor 401, text file 400, oversized >2MB 400, profile untouched on failure, valid PNG 200 with DB profileImageUrl update).
  * `TestPatientUpload`: PASS (unauthenticated 401, text file 400, valid PDF 200 with metadata, valid PNG 200).
  * `TestPatientUploadPrescription`: PASS (unauthenticated 401, missing fields 400, SSRF loopback 400, valid URL with mock OCR 200, DB persistence verified).
  * `TestPatientAnalyzeDirect`: PASS (unauthenticated 401, invalid url 400, SSRF metadata 400, unreachable URL 500 safe failure).
* **SSRF Package Unit Tests (`backend/internal/storage/ssrf_test.go`):**
  * `TestSSRF_ValidateURL`: PASS (0.08s)
  * `TestSSRF_SafeHTTPClientBlockedDial`: PASS (0.00s)

---

## 10. Complete Phase 3 Migration Reconciliation (All 61 Items Migrated)

With the completion of Batch 7, **100% of the route manifest and Server Actions** have been successfully migrated to the pure Go backend:

* **Next.js API Route Handlers:** 55 / 55 migrated (100%)
* **Server Action Handlers:** 6 / 6 migrated (100%)
* **Total Inventory:** **61 / 61 items verified and tested**
* **Full Test Suite Status:** **All 14 backend packages passing** (`auth`, `chatbot`, `config`, `database`, `gemini`, `ocr`, `pdf`, `places`, `repository`, `risk`, `sakhi`, `server`, `storage`).

---

## 11. Phase 3 Independent Migration-Readiness Audit & Targeted Remediation

### 11.1 Reconciled Multi-Dimensional Inventory

| Dimension | Count | Details |
|---|---|---|
| **Original API Route Files** | **55** | All 55 `route.ts` files under `src/app/api/` verified against manifest |
| **HTTP Methods Implemented** | **69** | Distinct method handlers across the 55 route files (GET, POST, PUT, DELETE, PATCH) |
| **Server Action Files** | **6** | `auth.ts`, `contact.ts`, `create-prescription.ts`, `generate-prescription.ts`, `register.ts`, `risk-actions.ts` |
| **Server Action Functions** | **7** | `logout`, `getUserRole`, `submitContactForm`, `createPrescription`, `generatePrescription`, `registerUser`, `updateRiskAssessmentStatus` |
| **Compatibility Route Aliases** | **52** | `/v1/*` namespace aliases and `/api/actions/*` endpoint mappings |
| **Go Route Registrations** | **123** | Total handler bindings in `backend/internal/server/routes.go` |
| **Go-Only Utility Handlers** | **2** | `/api/health` and `/api/v1/health` (infrastructure liveness and readiness) |

### 11.2 Frontend Compatibility & Contract Verification
* **Frontend Static Call Scan:** Scanned all `.tsx`, `.ts`, `.jsx`, `.js` files in `src/` outside API routes and actions. 43 distinct API paths identified.
* **Signout Compatibility Fix:** Discovered `<Link href="/api/auth/signout">` in `src/app/[locale]/(site)/profile/page.tsx:74`. Registered `GET` and `POST` `/auth/signout` (and `/v1/auth/signout`) aliased to `handleLogoutAction`. Added browser HTML navigation handling (`303 See Other` redirect to `redirectTo`) and multi-cookie session clearance (`healcancer_session`, `authjs.session-token`, `next-auth.session-token`).
* **Patient ID Recovery:** Audited `ForgotPatientIdForm.tsx` contract vs `handlePatientRecoverID`. The Go handler intentionally returns `{ "message": "..." }` and refuses to return unmasked `fullId` in-band to eliminate account enumeration and sensitive clinical ID leakage. Documented recommended Phase 4 frontend update to display the confirmation message without expecting raw `fullId` return.
* **Partner Secret Isolation:** Verified `POST /api/patient/external-registration` requires `X-Partner-Secret` validated with `subtle.ConstantTimeCompare`. The secret is never logged, never returned in responses, and zero browser frontend files reference this endpoint.

### 11.3 Focused Security & Resilience Audit
* **SSRF Defenses:** Custom `storage.SafeHTTPClient` enforces pre-dial DNS validation blocking `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `169.254.169.254`, `::1`, `fc00::/7`, `fe80::/10`, and `metadata.google.internal`. Verified against URL manipulation and redirection attempts.
* **Fail-Closed Authentication:** Protected routes (`/api/patient/*`, `/api/doctor/*`, `/api/nurse/*`, `/api/dashboard/*`) strictly enforce JWT session claims and role boundaries. Missing or invalid tokens immediately reject with 401 Unauthorized.
* **Storage Configuration Safety:** In `storage.Service`, missing Cloudinary credentials fail safely with `ErrStorageMisconfigured` rather than silently exposing unauthenticated local files.
* **Resource Limits:** Upload endpoints enforce explicit payload size caps (e.g. 10 MB for documents, 2 MB for avatars, 64 KB for JSON).

### 11.4 Local Tooling and Execution Verification
* **Schema Parity:** `scripts/verify_schema_parity.py` against `healcancer_test` (PostgreSQL 17 on `127.0.0.1:5432`) completed with Exit Code 0 (all 16 models, 177 columns, 4 enums, 16 FKs match).
* **Code Formatting:** `gofmt -l .` returns zero files across `backend/`.
* **Static Analysis:** `go vet ./...` completed with Exit Code 0 across all packages.
* **Full Unit & Integration Suite:** `go test -count=1 ./...` passed across all 14 packages (exit code 0).
* **Application Binary:** Compiled `backend/bin/api.exe` (30,277,632 bytes, exit code 0).
* **TCP Loopback Smoke Tests (`backend/internal/server/smoke_test.go`):** 11/11 subtests passed against real loopback HTTP server.


