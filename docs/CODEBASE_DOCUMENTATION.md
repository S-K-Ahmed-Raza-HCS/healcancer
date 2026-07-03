# Heal Cancer — Complete Codebase Technical Documentation

This document provides a highly detailed, comprehensive architectural and functional reference for the **Heal Cancer** codebase. It covers the entire directory structure, package dependencies, security configurations, database schemas, localization systems, and end-to-end dataflow mappings.

---

## Table of Contents
1. [Core Technology Stack & Package Reference](#1-core-technology-stack--package-reference)
2. [Database Architecture, Schema & Relationships](#2-database-architecture-schema--relationships)
3. [Security Architecture & Access Controls](#3-security-architecture--access-controls)
4. [Key System Dataflows](#4-key-system-dataflows)
5. [Specialized Subsystems & Modules](#5-specialized-subsystems--modules)
6. [File-by-File Directory Map](#6-file-by-file-directory-map)

---

## 1. Core Technology Stack & Package Reference

The application is structured as a full-stack Next.js web application utilizing React Server Components (RSC), API routes, and Server Actions. Below is the complete catalog of third-party libraries and dependencies configured in [`package.json`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/package.json):

### Core Framework & Runtimes
*   **`next` (v16.0.10)**: Core React Framework supporting App Router layout configurations, SSR/RSC rendering, and edge-ready API routes.
*   **`react` & `react-dom` (v19.0.0)**: Standard library versions bringing native support for React Server Actions and modern hook primitives.
*   **`typescript` (v5)**: Type-safety provider for all client and server operations.

### Database & ORM Layer
*   **`prisma` & `@prisma/client` (v5.22.0)**: Object-Relational Mapper (ORM) used to model database tables, manage migrations, and generate typesafe queries.
*   **`@neondatabase/serverless` (v0.10.0)** & **`@prisma/adapter-neon` (v5.22.0)**: Adapts Prisma to establish serverless connections to Neon PostgreSQL database instances over WebSockets, maximizing latency efficiency during cold starts.
*   **`@auth/prisma-adapter` (v2.11.1)**: Adapter to connect NextAuth session management with Prisma database models.

### Authentication & Authorization
*   **`@clerk/nextjs` (v6.36.5)**: Handles identity management, user enrollment, and session middleware for **Admin & Superadmin** roles.
*   **`next-auth` (v5.0.0-beta.30)**: Powers lightweight, credentials-based JWT authentication for clinical roles (**Doctor, Nurse, Lab Owner**) and **Patients**, including secure password verification and one-time OTP login states.

### AI, OCR & Cognitive Services
*   **`@google/generative-ai` (v0.24.1)** & **`@google/genai` (v1.38.0)**: SDK integrations with Google Gemini models. Utilized for analyzing patient clinical histories, generating report summaries, parsing patient questions, and powering the Sakhi-Care virtual assistant.
*   **`@google-cloud/vision` (v5.3.4)**: Powers the Optical Character Recognition (OCR) pipeline. Extracts raw machine-readable text from uploaded medical prescriptions and reports.
*   **`openai` (v6.35.0)**: Additional helper SDK for parsing transcripts or providing alternate diagnostic text summaries.

### UI, Animations & Layouts
*   **`tailwindcss` & `@tailwindcss/postcss` (v4)**: Modern CSS utility styling engine supporting responsive layouts.
*   **`framer-motion` (v12.23.26)** & **`motion` (v12.29.0)**: Micro-interaction and page transition framework.
*   **`gsap` (v3.15.0)**: High-performance animations for scroll-based interactions and landing pages.
*   **`recharts` (v3.8.0)**: Dynamic data visualization tool for plotting patient vitals, risk levels, and health trends.
*   **`lucide-react` (v0.554.0)**: Core iconography library.
*   **`@tiptap/react` & `@tiptap/starter-kit` (v3.14.0)**: Extensible rich-text editor setup for blogs, allowing contributors and reviewers to draft and layout content directly in the browser.

### Security Utilities
*   **`argon2` (v0.44.0)**: Computationally heavy hashing algorithm used to securely hash and verify passwords for clinical staff (Doctors, Nurses, Lab Owners).
*   **`bcryptjs` (v3.0.3)**: Lighter hashing algorithm used to secure Patient password strings.
*   **`zod` (v4.3.5)**: Client and server-side runtime validator used to assert inputs for form submittals and API requests.

### File Storage & Background PDF Processing
*   **`cloudinary` (v2.8.0)**: Manages cloud storage, retrieval, and transformations of doctor voice notes (MP3), medical reports (PDF/JPG), and blog featured images.
*   **`puppeteer` & `puppeteer-core` (v24.39.1)**: Headless browser library used by the server to render digital prescription pages into PDF documents during final submission.

---

## 2. Database Architecture, Schema & Relationships

The database is built on **PostgreSQL (Neon)**. Interactions are mediated through the [`prisma/schema.prisma`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/prisma/schema.prisma) model file.

```mermaid
erDiagram
    User ||--o{ Blog : "author/reviewer"
    User ||--o{ PrescriptionRecord : "signs"
    User ||--o{ Comment : "writes"
    User ||--o{ CommentLike : "likes"
    Patient ||--o| PatientHistory : "has"
    Patient ||--o| ReportAnalysis : "analyzes"
    PatientHistory ||--o| PatientHistoryDetails : "has details"
    PatientHistory ||--o{ TreatmentPlan : "has treatment plans"
    Doctor ||--o{ TreatmentPlan : "prescribes"
    RiskAssessment ||--o{ PrescriptionRecord : "produces"
    Blog ||--o| Author : "custom author"
    Blog ||--o| Reviewer : "custom reviewer"
    Blog ||--o{ Comment : "has comments"
    Comment ||--o{ Comment : "replies"
    Comment ||--o{ CommentLike : "has likes"
```

### Models & Field Reference

#### 1. User
Represents administrative, editorial, and clinical staff.
*   `id` (String, PK): Unique UUID.
*   `clerkId` (String, Unique): Clerk ID, used for Admin/Superadmin Single Sign-On (SSO).
*   `email` (String, Unique): Primary authentication identifier.
*   `password` (String, Nullable): Argon2 hash, null for Clerk SSO accounts.
*   `firstName` / `lastName` / `imageUrl` (String, Nullable): Profile metadata.
*   `role` (Enum `Role`): `SUPERADMIN`, `ADMIN`, `DOCTOR`, `NURSE`, `LAB_OWNER`, `PATIENT`, `USER`, `PENDING`.
*   `qualification` / `experience` (Nullable): Clinical records.
*   `mustChangePassword` (Boolean): Forces temporary passwords to be updated upon initial clinical log-in.

#### 2. Patient
Represents care recipients.
*   `id` (String, PK): Unique database primary key.
*   `patientId` (String, Unique, Nullable): Format `HCS-YYYY-XXXX` (User-facing custom identifier).
*   `name` / `email` / `phone` (String): Primary contact info.
*   `password` (String): Bcrypt hash.
*   `otpCode` / `otpExpires`: One-time password verification store.
*   `existingConditions` / `allergies` / `familyHistory` / `currentMedications` (Json): Structured clinical records.

#### 3. PatientHistory
Documents the specific care requests submitted by the patient.
*   `id` (String, PK): UUID.
*   `patientId` (String, FK): Relates to `Patient.id`.
*   `submissionType` (Enum): `diagnosed`, `prescription_upload`, `consultation`.
*   `status` (Enum `HistoryStatus`): `pending`, `in_review`, `contacted`.
*   `ocrRawExtractedText` (String, Nullable): Extracted text from documents via Google Vision OCR.

#### 4. PatientHistoryDetails
Holds AI-analyzed granular medical extracts parsed by Gemini.
*   `id` (String, PK): UUID.
*   `historyId` (String, FK): Relates to `PatientHistory.id`.
*   `drugExtracts` (Json): JSON array containing chemotherapy or drug details.
*   `diagnosticProcedures` (Json): JSON array containing scans/biopsies.
*   `summary` (String): AI-generated clinical breakdown of reports.

#### 5. RiskAssessment
Stores patient triage inputs and calculated severity ratings.
*   `id` (String, PK).
*   `name` / `age` / `gender` / `phone` / `email`.
*   `answers` (Json): Diagnostic responses (boolean answers).
*   `triggerQuestionIds` (Json): Specific answer IDs that forced severe flags.
*   `bucket` (String): Evaluated bucket (`LOW`, `MEDIUM`, `HIGH`).
*   `score` (Int): Calculated assessment numeric score.
*   `status` (Int): `0` (Not Contacted), `1` (Contacted), `2` (Escalated).

#### 6. PrescriptionRecord
Stores finalized prescriptions signed by clinical users.
*   `id` (String, PK).
*   `riskAssessmentId` (String, FK): Links to `RiskAssessment.id`.
*   `doctorId` (String, FK): Links to `User.id` (Authoring Doctor).
*   `pdfUrl` (String): Path to generated prescription PDF stored on Cloudinary.
*   `audioUrl` (String): Voice recording instructions.
*   `tests` (Json): Chosen laboratory tests.

---

## 3. Security Architecture & Access Controls

### Dual Authentication Strategy
1.  **Clerk SSO Provider**: Used exclusively for administrative boundaries (`/admin`, `/dashboard`). Clerk manages verification keys, MFA, and Superadmin permissions.
2.  **Auth.js (NextAuth) Credentials Provider**: Secures clinical workspaces and patient spaces (`/doctor`, `/nurse`, `/patient`).
    *   Authenticates via a single form in `/auth/cancer-access`. It queries both the `Patient` and `User` database tables dynamically to route roles appropriately.
    *   Supports Password-less secure OTP verification for patients.

### Role-Based Access Control (RBAC) & Router Protection
*   **Next.js Middleware Layer**: Evaluates incoming request headers using Clerk and NextAuth rules. Paths matching protected sub-folders are checked for active session payloads:
    *   `/doctor/**` -> Gated to session role `DOCTOR`
    *   `/nurse/**` -> Gated to session role `NURSE`
    *   `/patient/**` -> Gated to session role `PATIENT`
    *   `/dashboard/**` -> Gated to session roles `ADMIN` or `SUPERADMIN` via Clerk authentication checks.
*   **API Gating**: All serverless routes (`/api/doctor/*`, `/api/nurse/*`, etc.) extract session details via `auth()` (NextAuth) or `auth()` (Clerk) and immediately abort with `401 Unauthorized` if identity parameters are absent or mismatch.

### Passwords and Hashing
*   **Argon2 Hashing**: Standard password hashing format for all clinicians. Strong resistance against GPU cracking.
*   **Bcrypt Hashing**: Applied to all patients to maintain lightweight authorization.
*   **Temporary Password Resets (`mustChangePassword`)**: When admins register a new Doctor or Nurse profile, the `mustChangePassword` flag is set to `true`. If the clinician logs in with this flag, the middleware/router redirects them to `/doctor/change-password` or `/auth/change-password`, blocking access to internal dashboards until a custom password is set.

---

## 4. Key System Dataflows

### A. Triage & Risk Assessment Flow
1.  **User Input**: The user inputs basic vitals and answers oncology-specific questions on `/risk-check/questions`.
2.  **Scoring Logic**: Client-side Zustand stores (`useRiskStore`) record answers. Upon completion, answers are sent to `/api/risk-men` or `/api/risk-women`.
3.  **Severity Parsing**: The backend processes answers via scoring helpers, mapping questions to weights, compiling severe trigger IDs, and calculating a total score.
4.  **Database Persistence**: A new `RiskAssessment` record is written, tagged with a `bucket` (`LOW`, `MEDIUM`, `HIGH`).
5.  **Nurse Triage**: The assessment displays on the Nurse Dashboard (`/nurse/dashboard`). Nurses review assessments, follow up via phone, and update the triage status (`status` changes from `0` to `1` or `2` inside `/api/nurse/update-risk-status`).

### B. Patient Medical Report OCR and AI Analysis Flow
1.  **File Upload**: The patient uploads a PDF or image of their clinical report to Cloudinary via `/api/patient/upload`.
2.  **OCR Processing**: The backend passes the Cloudinary secure URL to `/api/ocr`. Google Cloud Vision OCR reads the document buffer and returns `ocrRawExtractedText`.
3.  **Gemini Clinical Extraction**: The raw OCR text is sent to Google Gemini (`/api/ai/analyze-reports`). Gemini parses the medical terminology, extracting:
    *   Prescribed drugs/chemotherapy compounds (`drugExtracts`)
    *   Diagnostic procedures performed/needed (`diagnosticProcedures`)
    *   Clinical summary written in user-friendly language
4.  **Caching & Persistence**: To avoid redundant external API calls, the results are stored in `PatientHistory` and `PatientHistoryDetails` (mapped to `Patient.id`). Subsequent dashboard queries load directly from PostgreSQL database schemas.

### C. Digital Prescription Generation Flow
1.  **Doctor Selection**: The doctor reviews the high-risk patient files, opens the prescription builder (`/doctor/prescription/[riskId]`), and drags-and-drops clinical diagnostic tests.
2.  **Audio Guide**: The doctor records audio notes (`AudioRecorder` component) which are saved directly to Cloudinary.
3.  **PDF Compilation**: On submit, the server sends the HTML layout containing test listings and notes to Puppeteer (`/src/lib/pdf-generator.ts`). Puppeteer compiles a clean PDF in a headless sandbox.
4.  **Prescription Log**: The compiled PDF is uploaded to Cloudinary, and its URL is saved under a new `PrescriptionRecord` linked to the patient's `riskAssessmentId` ID.

### D. Blog Moderation & Publishing Flow
1.  **Draft Creation**: A contributor uses the `RichTextEditor` (`/dashboard/blogs/create`) to write a blog post.
2.  **SEO Enrichment**: The editor includes fields for `seoTitle`, `seoDescription`, and `seoKeywords` to feed search indexing parameters.
3.  **Submission**: Saving submits the blog to the DB with status `PENDING_APPROVAL`.
4.  **Review Loop**: Superadmins view pending drafts in `/dashboard/blogs/approvals`.
    *   If approved, the status is updated to `PUBLISHED`.
    *   If rejected, a `rejectionReason` is added, and the status changes to `REJECTED`.
5.  **Client Render**: Published blogs are fetched by `/blogs/[slug]` along with pre-rendered Schema metadata (`FAQSchema`, `BlogSchema`) for SEO crawling.

---

## 5. Specialized Subsystems & Modules

### A. Health & Maternity Trackers & Calculators
Located in [`src/app/patient/(authenticated)/dashboard/calculators/`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs project/hospital/src/app/patient/(authenticated)/dashboard/calculators/), this section provides interactive health monitoring tools:
*   **Menstrual Cycle / Period Calculators**: Visual calendars to track cycles, flow phases, and predictive analysis.
*   **Fertility & Ovulation Tracker**: Calculates fertile windows based on historical dates.
*   **IVF / FET Due Date**: Tailored calculators for pregnancy transfers.
*   **hCG Doubling Time Calculator**: Tracks doubling periods of hCG values to evaluate development.
*   **Implantation & Pregnancy Test Calculators**: Suggests diagnostic testing intervals.

### B. Medicine Store & E-commerce System
A comprehensive pharmacy catalog and checkout checkout workflow:
*   **Pharmacy Dashboard (`/medicines`)**: Displays categories, filter tabs, brands, and search indices.
*   **Shopping Cart (`/cart`)**: Client-side Zustand store managing item counts, discounts, and checkout forms.
*   **E-Commerce State (`src/store/cartStore.ts`)**: Zustand store persistent state handling additions, updates, and removals of products.

### C. Sakhi AI Chatbot
Interactive voice and text medical assistant:
*   **AI Chat Panel (`/sakhi-care`)**: Client interface containing interactive chat skeletons.
*   **AI Routing (`/api/chatbot/route.ts`)**: Integrates with Google Gemini, utilizing contextual history strings to guide conversations safely.

### D. Google Maps / Place Search
*   **Hospital & Lab Finder (`/patient/hospitals-and-labs`)**: Connects to the Google Maps Javascript API (`@react-google-maps/api`), displaying nearby clinics and oncology centers based on geolocations fetched in `/api/maps/nearby-places`.

### E. Localization (i18n)
*   **Next-intl Routing System**: Managed via `src/i18n/request.ts` and `src/i18n/routing.ts` mapping pages under `/src/app/[locale]/`.
*   **Dictionary Files (`src/messages/`)**: Includes full translations in English (`en.json`), Hindi (`hi.json`), and Odia (`or.json`).

### F. CLI Scripts & Backfills (`scripts/`)
*   [`scripts/backfill-patients.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/scripts/backfill-patients.ts): Fills default patient profile elements.
*   [`scripts/migrate-doctors.js`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/scripts/migrate-doctors.js): Standardizes clinical login credentials.

---

## 6. File-by-File Directory Map

### 1. Database Configuration
*   [`prisma/schema.prisma`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/prisma/schema.prisma): Core database model schema.
*   [`src/lib/prisma.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/lib/prisma.ts): Configures the singleton database client, adapting to Serverless Postgres using Neon connections.

### 2. Authorization & Middleware Config
*   [`src/middleware.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/middleware.ts): Clerk global gateway protecting backend/admin pages. Passes unmapped clinical routes to localized translation engines.
*   [`src/auth.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/auth.ts): Core NextAuth configuration, verifying patient and doctor credentials using custom hashing strategies.
*   [`src/auth.config.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/auth.config.ts): Handles JWT tokens and session mapping callbacks.

### 3. Server Actions (`src/actions/`)
*   [`auth.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/actions/auth.ts): Signs users out and manages basic session actions.
*   [`contact.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/actions/contact.ts): Processes contact inquiries, persisting them to the database.
*   [`register.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/actions/register.ts): Standardizes registration fields, validates via Zod schemas, hashes passwords, and writes users to the database.
*   [`risk-actions.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/actions/risk-actions.ts): Server actions associated with risk assessment lifecycle.

### 4. Shared Core Libraries (`src/lib/`)
*   [`cloudinary.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/lib/cloudinary.ts): Manages secure API configuration for Cloudinary uploads.
*   [`email.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/lib/email.ts): Resend email integrations for notifications.
*   [`ocr.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/lib/ocr.ts): Extracts text from uploaded files using Google Cloud Vision client services.
*   [`gemini.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/lib/gemini.ts): Establishes system-wide Google Gemini API calls.
*   [`pdf-generator.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/lib/pdf-generator.ts): Spawns Puppeteer sandboxes to render prescription documents.
*   [`risk/unifiedScoring.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/lib/risk/unifiedScoring.ts): The unified risk scoring algorithm calculating risk levels and flags.

### 5. Application Routing & Endpoints (`src/app/`)

#### API Routes (`src/app/api/`)
*   [`api/ocr/route.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/api/ocr/route.ts): Handles raw text extraction from uploaded images.
*   [`api/ai/analyze-reports/route.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/api/ai/analyze-reports/route.ts): Uses Google Gemini to process extracted OCR text and structure it into clinical details.
*   [`api/patient/registration/route.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/api/patient/registration/route.ts): Manages new patient account registration.
*   [`api/doctor/prescription/route.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/api/doctor/prescription/route.ts): Receives diagnostic orders, generates PDF prescriptions via Puppeteer, and logs them in the database.
*   [`api/nurse/risk-assessments/route.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/api/nurse/risk-assessments/route.ts): Retrieves triage assessments for the nurse dashboard.
*   [`api/blogs/admin/route.ts`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/api/blogs/admin/route.ts): Administrative actions for managing articles.

#### Dashboards & Frontend Pages
*   [`app/patient/(authenticated)/dashboard/page.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/patient/(authenticated)/dashboard/page.tsx): Main patient workspace, displaying upcoming milestones, treatment timelines, and AI report summaries.
*   [`app/doctor/(protected)/dashboard/page.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/doctor/(protected)/dashboard/page.tsx): Doctor workspace, listing assigned patients and high-risk triage referrals.
*   [`app/nurse/dashboard/page.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/nurse/dashboard/page.tsx): Nurse triage workspace, displaying real-time patient risk assessments.
*   [`app/dashboard/page.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/dashboard/page.tsx): Admin analytics panel, showcasing system-wide metrics and user directories.
*   [`app/risk-check/page.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/app/risk-check/page.tsx): Cancer risk assessment home page.

### 6. Client Components & UX (`src/components/`)
*   [`components/auth/PatientLoginForm.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/components/auth/PatientLoginForm.tsx): Handle login form interactions for patients.
*   [`components/doctor/PrescriptionBuilderClient.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/components/doctor/PrescriptionBuilderClient.tsx): Prescription builder dashboard, allowing doctors to select tests and write guidelines.
*   [`components/doctor/AudioRecorder.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/components/doctor/AudioRecorder.tsx): Handles voice note recording, processing audio streams into base64 for Cloudinary storage.
*   [`components/RichTextEditor.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/components/RichTextEditor.tsx): Extensible WYSIWYG editor using Tiptap for creating and editing blog articles.
*   [`components/patient/journey/TreatmentTimeline.tsx`](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/src/components/patient/journey/TreatmentTimeline.tsx): Renders the interactive milestone timeline for the patient's care journey.
