# Heal Cancer Platform — System Overview (Full-Stack)

**Project**: Heal Cancer Platform  
**Type**: Full-stack AI-powered healthcare system  
**Architecture**: Next.js App Router + API Routes + Server Actions  
**Primary domains**: Risk assessment, patient journey tracking, OCR + AI analysis, prescriptions (PDF + audio), role dashboards, blogs (admin editorial), pharmacy module (catalog + cart)

> **Status labeling** used in this document  
> - **Implemented**: Verified in the repository code paths referenced below.  
> - **Planned**: Not currently implemented in code; documented as a proposed design (per project scope).  
> - **UI-only**: UI and client state exist, but no payment/order backend is currently implemented (per project scope).

---

## 1. Introduction

### Purpose
Heal Cancer is a healthcare platform focused on early risk detection, patient onboarding, clinical workflow coordination, and AI-assisted interpretation of patient-submitted medical documents (reports/prescriptions) to power a structured, trackable cancer-care journey.

### Target users
- **Patient**: completes risk check, registers/logs in, uploads reports/prescriptions, tracks journey milestones, views AI summaries and insights.
- **Doctor**: reviews high-risk assessments, generates digital prescriptions (diagnostic tests + notes), creates treatment plans, optionally records audio instructions.
- **Nurse**: triages incoming risk assessments, updates contact/escalation status, prioritizes based on risk bucket.
- **Lab Owner**: has a dashboard scaffold (current feature set may be minimal depending on implementation).
- **Admin / Superadmin**: manages staff users (doctor/nurse/lab), blog editorial workflow, and admin dashboards (using Clerk).

### Core vision
- **Reduce time-to-triage** using structured risk scoring and workflow prioritization.
- **Make complex medical documents actionable** using OCR + AI extraction, with caching and incremental updates.
- **Create a continuous “patient journey” timeline** that merges assessments, consultations, reports, analyses, and recovery indicators into a coherent narrative.

---

## 2. Technology Stack

### Frontend
- **Next.js App Router** (repo currently uses **Next.js 16**): `package.json`
- **React 19**
- **Tailwind CSS v4**
- **Shadcn UI / Radix UI** (component primitives)
- **Framer Motion / Motion / GSAP** (animations)
- **Recharts** (charts/graphs)
- **Zustand + persistence middleware** (client state)

### Backend Architecture (Go + Chi Engine)
- **High-Performance Go Engine (`backend/`)**: Pure Go binary running `go-chi/chi/v5` handling all API routes (`/api/*`), role-based authorization, JWT session verification, audit logging, and transactional clinical workflows.
- **Reverse Proxy / Local Dev**: Next.js App Router (`next.config.ts`) rewrites `/api/*` to Go backend (`http://127.0.0.1:8080/api/*`). In production, Caddy v2 proxies `/api/*` directly to the compiled Go binary.
- **Legacy Pruning (Phase 4.16)**: Legacy Next.js route handlers (`src/app/api/`), obsolete server actions (`src/actions/`), and heavy Puppeteer/Chromium dependencies have been safely removed after full parity verification.

### Database & ORM
- **PostgreSQL 16**: High-performance local NVMe database (`healcancer_test` / production VPS), tuned for low memory footprints (`shared_buffers = 32MB`, `max_connections = 25`).
- **Connection Engine**: High-throughput `jackc/pgx/v5` pool in Go with strict parameterization (`$1, $2`).
- **Schema Parity**: `prisma/schema.prisma` is retained as the authoritative reference schema and for automated parity audits (`scripts/verify_schema_parity.py`).

### AI, OCR & Document Processing
- **Google Gemini & Cloud Vision**: Implemented natively in Go (`backend/internal/gemini/`, `backend/internal/ocr/`).
- **Native PDF Generation**: Go `maroto/v2` vector rendering (<15 MB RSS) replacing Chromium/Puppeteer for prescription documents.

### Storage & Media
- **Cloudinary**: Unified media storage integrated in Go (`backend/internal/storage/`) and frontend upload forms.

### Key Architecture Components
| Component | Engine / Tech | Status | Primary Code Paths |
|---|---|---:|---|
| Backend API | Go `chi/v5` + `pgx/v5` | Implemented (100% Parity) | `backend/internal/server/`, `backend/cmd/api/` |
| Auth & Sessions | Go dual Argon2id/Bcrypt + JWT | Implemented | `backend/internal/auth/`, `src/lib/session-token.ts` |
| Database | PostgreSQL 16 (Local NVMe) | Active | Port 5432, `jackc/pgx/v5` Pool |
| PDF Generator | Pure Go `maroto/v2` | Implemented (<15MB RSS) | `backend/internal/pdf/` |
| Reverse Proxy | Caddy v2 / Next.js rewrites | Implemented | `Caddyfile`, `next.config.ts` |
| Media Storage | Cloudinary API | Implemented | `backend/internal/storage/` |
| Schema History | Prisma Schema & Migrations | Retained (Read-Only) | `prisma/schema.prisma`, `docs/migration/` |

---

## 3. System Architecture

### High-level architecture
The platform is a single Next.js application that serves:
- **Frontend UI** via App Router pages and components
- **Backend endpoints** via API routes
- **Business logic** via server actions and service modules
- **Data persistence** via Prisma → Neon Postgres
- **Media storage** via Cloudinary
- **AI/OCR** via Google Vision + Gemini

### Layer breakdown
| Layer | Responsibilities | Examples |
|---|---|---|
| **Presentation (UI)** | Pages, dashboards, forms, UX flows | `src/app/**/page.tsx`, `src/components/**` |
| **Client state** | Cart, risk flow progress, local persistence | `src/store/cartStore.ts`, `src/lib/store/useRiskStore.ts` |
| **Access control** | Session role checks, admin gating | `src/auth.config.ts`, `src/lib/auth.ts`, API route guards |
| **API & Actions** | Data mutations/fetch, workflows | `src/app/api/**`, `src/actions/**` |
| **Services** | AI/OCR integration, uploads, PDF generation | `src/lib/gemini.ts`, `src/lib/ocr.ts`, `src/lib/cloudinary.ts`, `src/lib/pdf-generator.ts` |
| **Data layer** | Prisma models, adapters, queries | `prisma/schema.prisma`, `src/lib/prisma.ts` |

### Architecture diagram (mermaid)

```mermaid
flowchart TD
  Browser[Browser_UI] --> NextApp[NextJS_AppRouter]

  NextApp --> ClientState[Zustand_PersistedState]
  NextApp --> ServerActions[ServerActions]
  NextApp --> ApiRoutes[API_Routes]

  ServerActions --> Services[DomainServices]
  ApiRoutes --> Services

  Services --> Prisma[PrismaClient_NeonAdapter]
  Prisma --> Neon[(Neon_Postgres)]

  Services --> Cloudinary[Cloudinary_Storage]
  Services --> Vision[GoogleVision_OCR]
  Services --> Gemini[GoogleGemini_AI]
```

### End-to-end data flow (real-world)
1. **Patient onboarding**: registers → logs in (Auth.js) → enters profile → runs risk assessment.
2. **Risk scoring**: patient answers are mapped to points → unified scoring produces bucket + reasons → stored as `RiskAssessment`.
3. **Clinical workflow**:
   - **Nurse** views assessments sorted by priority and updates status (not-contacted/contacted/escalated).
   - **Doctor** generates prescription for a specific `RiskAssessment` and stores a PDF + audio in Cloudinary and a `PrescriptionRecord` in DB.
4. **Reports ingestion**: patient uploads prescription/report (Cloudinary) → OCR extracts text → stored in `PatientHistory.ocrRawExtractedText`.
5. **AI analysis**:
   - Gemini parses OCR text into structured entities and summary cached in `PatientHistoryDetails`.
   - Patient-facing longitudinal analysis is cached in `ReportAnalysis` and updated incrementally when new records appear.
6. **Journey synthesis**: `/api/patient/journey` merges assessments + prescriptions + history + analyses into a timeline and computes 6-stage milestone completion.

---

## 4. Folder Structure

### Repository layout (high-signal)
```
prisma/
  schema.prisma
  migrations/
public/
  images/
  frames/
src/
  app/
    (site)/...                      # public marketing + ecommerce pages
    patient/(authenticated)/...      # patient protected pages
    doctor/(protected)/...           # doctor protected pages
    nurse/dashboard/...              # nurse pages
    lab/dashboard/...                # lab pages
    dashboard/...                    # admin dashboard pages (Clerk)
    api/...                          # API routes
  actions/...                        # server actions
  components/...                     # UI components grouped by domain
  lib/...                            # services, data, schemas, validations
  store/...                          # Zustand stores (cart)
  types/...                          # shared types
docs/
  api/ architecture/ components/ setup/
```

### Feature-based organization (how modules connect)
- `src/app/*`: route groups map to roles and domains:
  - `src/app/patient/(authenticated)/*`: patient dashboard, profile, reports, journey
  - `src/app/doctor/(protected)/*`: doctor dashboard, prescription builder, treatment pages
  - `src/app/dashboard/*`: admin dashboards (users/doctors/blog approvals/data)
  - `src/app/api/*`: API entrypoints, grouped by domain (`patient`, `doctor`, `nurse`, `ai`, `ocr`, `blogs`, `upload`)
- `src/lib/*`: cross-cutting services:
  - `risk/*`: scoring + questions + config
  - `ocr.ts`: Google Vision OCR
  - `gemini.ts`: Gemini doc analyzer (image/PDF inline parts)
  - `pdf-generator.ts`: Puppeteer prescription PDF renderer
  - `cloudinary.ts`: upload helper with retry + raw asset support
- `src/actions/*`: server actions for workflows (e.g., doctor prescription generation).
- `src/store/*` and `src/lib/store/*`: persisted client state (cart and risk flow).

---

## 5. Authentication & Role-Based Access

### Two-auth strategy (implemented)
This repo uses **two distinct authentication systems**:

1) **Clerk** (Admin/Superadmin + privileged admin APIs)
- Middleware: `src/middleware.ts` uses `clerkMiddleware()` and applies to both pages and API routes.
- DB role lookup helpers: `src/lib/auth.ts` (`getRole()`, `isAdmin()`, `isSuperAdmin()`)
- Admin-protected routes in API check Clerk user id (`auth()` from Clerk), then validate DB role.

2) **Auth.js / NextAuth (Credentials + JWT)** (Patient + Staff: doctor/nurse/lab)
- Configuration: `src/auth.ts`, `src/auth.config.ts`
- Session strategy: JWT
- Credentials authorization supports:
  - patient login by `patientId` or `email` + bcrypt verify
  - staff login by `email` + argon2 verify
- Role is embedded into JWT/session and used for route guarding in API routes and protected pages.

### Role definitions (DB)
Defined in `prisma/schema.prisma`:
- `SUPERADMIN`, `ADMIN`, `DOCTOR`, `NURSE`, `LAB_OWNER`, `PATIENT`, `PENDING`

### Route protection strategy (patterns used)
| Surface | Primary guard | Notes |
|---|---|---|
| Admin dashboard pages | Clerk middleware + DB role checks | Many admin APIs also verify DB role server-side |
| Patient/staff pages | NextAuth session role checks (in page loaders / API routes) | `authorized()` callback also redirects from `/auth/cancer-access` based on role |
| API routes (patient/staff) | `auth()` from `@/auth` and `session.user.role` checks | Common pattern: `if (!session || session.user.role !== "X") return 401` |

### Auth routing behavior (implemented)
Auth.js config includes a post-login redirect hub:
- Sign-in page: `/auth/cancer-access`
- `authorized()` callback redirects authenticated users based on role:
  - DOCTOR → `/doctor/dashboard`
  - NURSE → `/nurse/dashboard`
  - LAB_OWNER → `/lab/dashboard`
  - PATIENT → `/patient/dashboard`

```mermaid
flowchart TD
  Login[Auth_CancerAccess] --> NextAuth[AuthJS_Credentials]
  NextAuth -->|JWT_session| RoleRedirect{Role?}
  RoleRedirect -->|DOCTOR| DoctorDash[/doctor/dashboard]
  RoleRedirect -->|NURSE| NurseDash[/nurse/dashboard]
  RoleRedirect -->|LAB_OWNER| LabDash[/lab/dashboard]
  RoleRedirect -->|PATIENT| PatientDash[/patient/dashboard]
```

---

## 6. Database Schema

### Core models (selected excerpts)

```prisma
enum Role {
  SUPERADMIN
  ADMIN
  DOCTOR
  NURSE
  LAB_OWNER
  PATIENT
  PENDING
}

model Patient {
  id              String   @id @default(cuid())
  patientId       String?  @unique
  name            String
  email           String   @unique
  password        String
  history         PatientHistory?
  reportAnalysis  ReportAnalysis?
  // ... extended profile fields stored as Json (conditions, meds, etc.)
}

model RiskAssessment {
  id                String   @id @default(cuid())
  gender            String
  answers           Json
  score             Int?
  bucket            String
  reasons           Json
  triggerQuestionIds Json?
  recommendedAction String
  status            Int @default(0)
  prescriptions     PrescriptionRecord[]
}

model PrescriptionRecord {
  id               String @id @default(cuid())
  riskAssessmentId String
  doctorId         String
  pdfUrl           String
  audioUrl         String
  tests            Json
}

model PatientHistory {
  id                  String  @id @default(uuid())
  patientId           String  @unique
  submissionType      SubmissionType
  prescriptionImageUrl String?
  ocrRawExtractedText  String?
  status              HistoryStatus @default(pending)
  details             PatientHistoryDetails?
  treatmentPlan       TreatmentPlan[]
}

model PatientHistoryDetails {
  id                   String @id @default(uuid())
  historyId            String @unique
  drugExtracts         Json?
  diagnosticProcedures Json?
  surgicalRadiation    Json?
  summary              String?
}

model ReportAnalysis {
  id         String @id @default(cuid())
  patientId  String @unique
  reportIds  Json
  analysis   Json
  version    Int @default(1)
}
```

### Relationship map
- **Patient ↔ PatientHistory**: \(1:1\) via `PatientHistory.patientId @unique`
- **PatientHistory ↔ PatientHistoryDetails**: \(1:1\) cached structured extraction for a history record
- **PatientHistory ↔ TreatmentPlan**: \(1:N\) doctor-authored plans tied to a history record
- **RiskAssessment ↔ PrescriptionRecord**: \(1:N\) prescriptions generated for a specific assessment
- **Patient ↔ ReportAnalysis**: \(1:1\) longitudinal AI analysis cache for the patient
- **User ↔ Blog**: author relation keyed by `clerkId` (admin editorial flow)

### Data modeling notes (production implications)
- Many clinical fields are stored as `Json` to support flexible schemas (medications, address, procedures). This improves iteration speed but requires strong validation at API boundaries (Zod) and consistent frontend contracts.
- Risk assessment includes `triggerQuestionIds` and `reasons`, enabling explainable triage.

---

## 7. Core Features

### Role dashboards (implemented)
| Role | Primary UI routes | Key capabilities |
|---|---|---|
| Patient | `src/app/patient/(authenticated)/*` | dashboard, journey, reports, profile, uploads, AI insights |
| Doctor | `src/app/doctor/(protected)/*` | dashboard, prescription builder, treatment creation |
| Nurse | `src/app/nurse/dashboard/page.tsx` | triage risk assessments, update statuses |
| Lab owner | `src/app/lab/dashboard/page.tsx` | dashboard scaffold (feature depth depends on implementation) |
| Admin/Superadmin | `src/app/dashboard/*` | staff management, blog approvals, data dashboards (Clerk gated) |

### Risk assessment module (implemented)
- UI flow: `src/app/risk-check/*` + persisted state `src/lib/store/useRiskStore.ts`
- Scoring pipeline:
  - answers → points mapping: `src/lib/risk/scoringMapper.ts`
  - unified scoring: `src/lib/risk/unifiedScoring.ts`
  - actions messaging: `src/lib/risk/riskConfig.ts`
- APIs:
  - `POST /api/risk-men`: computes and persists men assessment
  - `POST /api/risk-women`: computes and persists women assessment

### Prescription generation (implemented)
- **Doctor UI**: `src/app/doctor/(protected)/prescription/[riskId]/page.tsx` uses `src/components/doctor/PrescriptionBuilderClient.tsx`
- **Server Action**: `src/actions/doctor/generate-prescription.ts`
- **API equivalent**: `src/app/api/doctor/prescription/route.ts` (multipart form upload with optional audio file)
- **PDF renderer**: `src/lib/pdf-generator.ts` (Puppeteer HTML → A4 PDF buffer, includes local asset interception)
- **Storage**: Cloudinary raw upload (PDF) and video upload (WebM audio)
- **Persistence**: `PrescriptionRecord` records `pdfUrl`, `audioUrl`, selected tests JSON, notes

**Clinical value**:
- standardizes diagnostic recommendations for high-risk submissions
- creates an auditable clinical artifact (PDF + optional audio guidance)

### Patient profile & medical data tracking (implemented)
- **Profile CRUD**: `GET/POST /api/patient/profile` stores structured fields in `Patient` JSON columns
- **Avatar upload**: `POST /api/upload/patient-avatar` uploads an image to Cloudinary with face-focused transformation and size limits

### Patient history & report ingestion (implemented)
Patient “history” is modeled as a single primary record per patient (`PatientHistory.patientId @unique`) and is updated/created via upserts for different intake flows:
- **Already diagnosed intake**: `POST /api/patient/already-diagnosed`
- **Consultation request**: `POST /api/patient/contact`
- **Prescription upload + OCR**: `POST /api/patient/upload-prescription` (OCR text saved to `ocrRawExtractedText`)
- **Generic file upload**: `POST /api/patient/upload` (images/PDFs to Cloudinary)
- **History read/write**: `GET/POST /api/patient/history` (one-time create in the POST path; other intakes use upsert routes)

### Patient journey & timeline (implemented)
- **Journey timeline + milestones**: `GET /api/patient/journey`
  - merges: `PatientHistory` + `RiskAssessment` + `PrescriptionRecord` + `ReportAnalysis`
  - computes 6-stage milestone completion and an events timeline

### Reports page & dashboard events (implemented)
- **Dashboard events**: `GET /api/patient/reports` returns recent reports + risk assessment marker
- **Reports + cached analysis**: `GET /api/patient/reports-with-analysis` returns report list + longitudinal AI analysis (`ReportAnalysis`) and indicates whether result came from cache

### Nurse triage workflow (implemented)
- **List assessments**: `GET /api/nurse/risk-assessments` sorts by priority bucket mapping
- **Update triage status**: `PATCH /api/nurse/update-risk-status` updates `RiskAssessment.status`:
  - `0`: not contacted
  - `1`: contacted
  - `2`: escalated

### Doctor treatment workflow (implemented)
- **Create treatment plan**: `POST /api/doctor/treatment`
  - creates `TreatmentPlan` for a `PatientHistory`
  - updates `PatientHistory.status` to `in_review`

### Blog system (implemented, admin editorial)
- **Admin authoring** (ADMIN/SUPERADMIN):
  - `POST /api/blogs` create draft
  - `GET /api/blogs` list author’s blogs
  - `PUT/DELETE /api/blogs/[id]` edit/delete (author or superadmin; author edits force status back to DRAFT)
  - `PUT /api/blogs/[id]/submit` submit draft/rejected → pending approval
- **Superadmin review**:
  - `GET /api/blogs/pending` list pending approval
  - `PUT /api/blogs/[id]/approve` sets status to `PUBLISHED` and stores reviewer id
  - `PUT /api/blogs/[id]/reject` sets status to `REJECTED` with reason
  - `PUT /api/blogs/[id]/feature` toggles `isFeatured`
  - `GET /api/blogs/admin?status=...` filter/list by status
- **Public blog read**:
  - UI routes: `src/app/(site)/blogs/*`
  - API `GET /api/blogs/[id]` returns a blog with author fields (used for preview/admin flows)

### Medicines e-commerce module (Implemented for catalog + cart; checkout is UI-only)
- **Catalog UI**:
  - `src/app/(site)/medicines/page.tsx`
  - `src/app/(site)/medicines/[category]/page.tsx`
  - `src/app/(site)/medicines/[category]/[id]/page.tsx`
- **Cart UI**:
  - `src/app/(site)/cart/page.tsx`
  - cart state: `src/store/cartStore.ts` (persisted to `heal-cancer-cart`)
  - post-login cart restore: `src/components/auth/PostLoginHandler.tsx` (sessionStorage → Zustand)
- **Checkout**: **UI-only** (no payment provider, order persistence, or fulfillment APIs in current repo)

### Hospital & labs finder (Google Maps) — Planned
- No Google Maps/Places implementation currently exists in `src/` (per repo search); documented in §12 as a planned module.

---

## 8. AI & OCR Workflows

### OCR extraction process (implemented)
- Endpoint: `POST /api/ocr` (`src/app/api/ocr/route.ts`)
- Service: `extractTextFromImage(imageUrl)` (`src/lib/ocr.ts`)
- Credentials strategy:
  - **Production (Vercel)**: uses `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_PROJECT_ID` if present
  - **Fallback**: uses `GOOGLE_APPLICATION_CREDENTIALS` auto-discovery if env-based credentials are absent

**Real-world flow**:
1. Client uploads an image/PDF to Cloudinary (or provides an image URL)
2. Client calls `/api/ocr` with `{ imageUrl }`
3. Server fetches the image bytes and runs Vision `textDetection`
4. Extracted text is returned to the client and/or stored on a patient history record

### Gemini analysis flow (implemented)
There are multiple Gemini usage patterns in the repo:

1) **Structured extraction from OCR text** (Doctor-facing; cached per history record)
- Endpoint: `POST /api/ai/analyze-history` (`src/app/api/ai/analyze-history/route.ts`)
- Input: `{ historyId }`
- Cache: `PatientHistoryDetails` by `historyId`
  - if exists and has `summary`, return cached
  - if exists but `summary` missing, delete and re-create
- Prompt outputs strict JSON:
  - `summary`
  - `drugExtracts[]`
  - `diagnosticProcedures[]`
  - `surgicalRadiation[]`

2) **Longitudinal patient-friendly analysis across reports and assessment** (Patient-facing; cached per patient)
- Endpoint: `GET /api/patient/reports-with-analysis` (`src/app/api/patient/reports-with-analysis/route.ts`)
- Cache: `ReportAnalysis` by `patientId`, with `reportIds[]` to support incremental updates
- Incremental updates: if new report IDs exist vs cached IDs, Gemini is called with:
  - existing analysis + new reports + new assessment (if present)
  - output normalized to:
    - `summary`, `riskLevel (0-100)`, `issues[]`, `improvements[]`, `stabilityTrend[{date,score}]`, `nextSteps[]`

3) **Patient journey “simple language” analysis** (Patient-facing)
- Endpoint: `POST /api/ai/analyze-reports` (`src/app/api/ai/analyze-reports/route.ts`)
- Inputs: derived server-side from `Patient` + `RiskAssessment` + `PatientHistory` (details + treatment plans)
- Output strict JSON:
  - `summary`, `issues[]`, `improvements[]`, `riskLevel`, `nextSteps[]`, `trends{healthScore[],dates[]}`

4) **Document/image/PDF analysis wrapper** (Generic; used by patient analyze route and history route fallback)
- Service: `analyzeMedicalDocuments(fileUrls)` in `src/lib/gemini.ts` (uses `@google/genai`)
- Endpoint: `POST /api/patient/analyze` accepts `{ url }` and calls `analyzeMedicalDocuments([url])`

### ReportAnalysis caching strategy (implemented)
`ReportAnalysis` stores:
- `reportIds`: JSON array of history IDs + risk assessment ID
- `analysis`: JSON payload from Gemini
- `lastAnalyzedAt`, `version` for evolution

The cache is updated via Prisma `upsert` so that:
- first-time analysis creates row
- subsequent incremental updates overwrite `analysis` and `reportIds`

### Incremental AI updates (implemented)
Incremental updates are driven by ID diffs:
- `currentReportIds` = `PatientHistory.ids` + optional `RiskAssessment.id`
- `cachedIds` = `ReportAnalysis.reportIds`
- `newReportIds` = `currentReportIds - cachedIds`

If `newReportIds` is non-empty, the prompt includes **EXISTING ANALYSIS** plus **NEW REPORTS**.

### Health scoring system (implemented + inferred contracts)
There are two “scoring” concepts:
- **Risk scoring**: deterministic point/override scoring for triage (`/api/risk-*` → `calculateUnifiedRisk()`)
- **Health stability score**: AI-generated \(0–100\) trend values from Gemini outputs used in patient journey/insights

---

## 9. Patient Lifecycle

### The 6-stage progression algorithm (implemented)
Implemented in `GET /api/patient/journey` (`src/app/api/patient/journey/route.ts`).

Stages:
1. **Assessment**: at least one `RiskAssessment` exists
2. **Consultation**: at least one `PrescriptionRecord` exists
3. **Treatment**: presence of patient history and/or prescription tests implies treatment activity
4. **Reports**: history presence (reports/prescriptions uploaded)
5. **Monitoring**: `ReportAnalysis` exists (AI tracking)
6. **Recovery**: derived from latest analysis (improving + not high risk + no critical issues)

```mermaid
flowchart LR
  A[Assessment] --> B[Consultation]
  B --> C[Treatment]
  C --> D[Reports]
  D --> E[Monitoring]
  E --> F[Recovery]
```

### Real-world lifecycle narrative
1. Patient completes risk check and receives a bucket + recommended action.
2. High-risk cases are prioritized for nurse triage; nurse updates contact status.
3. Doctor reviews the assessment and generates a diagnostic plan as a PDF prescription, optionally with audio guidance.
4. Patient uploads prescriptions/reports; OCR extracts text; Gemini structures findings and summarizes.
5. The system builds an event timeline and visual milestones, then provides ongoing monitoring via incremental AI updates.

---

## 10. API Reference

### Conventions
- **Auth.js protected routes** typically use:
  - `const session = await auth()` from `@/auth`
  - `session.user.role` for role checks
- **Clerk protected routes** typically use:
  - `const { userId } = await auth()` from `@clerk/nextjs/server`
  - DB role check via `prisma.user.findUnique({ where: { clerkId: userId } })`

### API index (implemented)
Below is an index of API routes discovered under `src/app/api/**/route.ts`.

#### Auth
| Method | Path | Purpose | Auth |
|---|---|---|---|
| GET/POST | `/api/auth/[...nextauth]` | Auth.js handlers | Public (session issuance) |
| POST | `/api/auth/change-password` | Auth.js password change flow | Auth.js |

#### Risk assessment
| Method | Path | Purpose | Auth |
|---|---|---|---|
| POST | `/api/risk-men` | Compute + persist risk (MEN) | Public (no session required) |
| POST | `/api/risk-women` | Compute + persist risk (WOMEN) | Public (no session required) |
| PATCH/GET* | `/api/risk-assessment/status` | *Route not found in repo at time of documentation build* | N/A |

#### Patient
| Method | Path | Purpose | Auth |
|---|---|---|---|
| POST | `/api/patient/registration` | Patient signup (generates `HCS-XXXX-YY`) | Public |
| GET/POST | `/api/patient/profile` | Get/update patient profile JSON fields | PATIENT |
| GET/POST | `/api/patient/history` | Get/create patient history (one-time create) | Auth.js (any logged-in user) |
| POST | `/api/patient/already-diagnosed` | Upsert diagnosis intake into history | Auth.js |
| POST | `/api/patient/contact` | Upsert consultation request into history | Auth.js |
| POST | `/api/patient/upload` | Upload patient reports (images/PDF) to Cloudinary | Auth.js |
| POST | `/api/patient/upload-prescription` | Upsert prescription upload + OCR into history | Auth.js |
| GET | `/api/patient/dashboard` | Patient dashboard data | PATIENT |
| GET | `/api/patient/reports` | Patient reports/events | PATIENT |
| GET | `/api/patient/reports-with-analysis` | Reports + cached/incremental AI analysis | PATIENT |
| GET | `/api/patient/journey` | Journey timeline + milestones | PATIENT |
| POST | `/api/patient/analyze` | Analyze a provided file URL via Gemini wrapper | Auth.js |
| POST | `/api/patient/recover-id` | Recover patient id by email/phone (returns masked + full id) | Public |

#### Doctor
| Method | Path | Purpose | Auth |
|---|---|---|---|
| POST | `/api/doctor/prescription` | Create prescription record + PDF + audio uploads | DOCTOR |
| POST | `/api/doctor/treatment` | Create treatment plan for a history record | DOCTOR |
| POST | `/api/doctor/change-password` | Doctor change password | DOCTOR |

#### Nurse
| Method | Path | Purpose | Auth |
|---|---|---|---|
| GET | `/api/nurse/risk-assessments` | List and priority-sort assessments | NURSE |
| PATCH | `/api/nurse/update-risk-status` | Update assessment contact status | NURSE |

#### AI & OCR
| Method | Path | Purpose | Auth |
|---|---|---|---|
| POST | `/api/ocr` | OCR extraction from image URL | Public (currently not session-gated) |
| POST | `/api/ai/analyze-history` | Extract structured entities from OCR text (cached) | DOCTOR |
| POST | `/api/ai/analyze-reports` | Patient-friendly timeline analysis | PATIENT |

#### Uploads (Admin vs Patient)
| Method | Path | Purpose | Auth |
|---|---|---|---|
| POST | `/api/upload/image` | Upload blog featured image to Cloudinary | ADMIN/SUPERADMIN (Clerk + DB role) |
| POST | `/api/upload/patient-avatar` | Upload patient avatar to Cloudinary | PATIENT |

#### Blogs (Admin editorial)
| Method | Path | Purpose | Auth |
|---|---|---|---|
| GET/POST | `/api/blogs` | List own blogs / create draft | ADMIN/SUPERADMIN (Clerk + DB role) |
| GET/PUT/DELETE | `/api/blogs/[id]` | Read/update/delete blog | Clerk (author or superadmin) |
| PUT | `/api/blogs/[id]/submit` | Submit for approval | Clerk (author) |
| GET | `/api/blogs/pending` | List pending approval | SUPERADMIN |
| PUT | `/api/blogs/[id]/approve` | Approve/publish | SUPERADMIN |
| PUT | `/api/blogs/[id]/reject` | Reject with reason | SUPERADMIN |
| PUT | `/api/blogs/[id]/feature` | Toggle featured | SUPERADMIN |
| GET | `/api/blogs/admin` | Filter list by status | SUPERADMIN |

#### Admin dashboards
| Method | Path | Purpose | Auth |
|---|---|---|---|
| POST | `/api/dashboard/users` | Create staff user (doctor/nurse/lab) | ADMIN/SUPERADMIN |
| GET/POST | `/api/dashboard/doctors` | List/create doctors | ADMIN/SUPERADMIN |
| POST | `/api/dashboard/doctors/reset-password` | Reset doctor password | ADMIN/SUPERADMIN |
| GET | `/api/users` | List all users (Clerk authenticated; role enforcement varies by route) | Clerk |
| POST | `/api/users` | Create/sync user (currently returns `Not implemented yet`) | Clerk |
| GET | `/api/user/me` | Current admin user info | Clerk |
| GET/POST | `/api/data` | List/create `DataRecord` | Clerk |
| GET | `/api/dashboard/doctors` | Doctors list | ADMIN/SUPERADMIN |
| GET | `/api/test-route` | Test endpoint | Varies |

### Example requests/responses

#### 1) Risk assessment (MEN)
```http
POST /api/risk-men
Content-Type: application/json

{
  "name": "John Doe",
  "age": 45,
  "phone": "+1-555-0000",
  "answers": {
    "q1": "hard_stable",
    "q3": "occasional",
    "q12": "moderate",
    "q9_10": "never_overdue"
  }
}
```

```json
{
  "bucket": "MEDIUM",
  "score": 12,
  "reasons": ["..."],
  "triggerQuestionIds": [],
  "recommendedAction": "Some symptoms need evaluation. A doctor consultation is recommended."
}
```

#### 2) Doctor prescription generation (multipart + optional audio)
```http
POST /api/doctor/prescription
Content-Type: multipart/form-data; boundary=...

--boundary
Content-Disposition: form-data; name="riskAssessmentId"

ckx...
--boundary
Content-Disposition: form-data; name="tests"

[{"id":"cbc","name":"CBC","category":"Blood","description":"..." }]
--boundary
Content-Disposition: form-data; name="notes"

Clinical diagnostic plan...
--boundary
Content-Disposition: form-data; name="audioFile"; filename="audio.webm"
Content-Type: audio/webm

...binary...
--boundary--
```

```json
{
  "success": true,
  "pdfUrl": "https://res.cloudinary.com/.../download?...",
  "audioUrl": "https://res.cloudinary.com/.../video/upload/...webm",
  "recordId": "..."
}
```

---

## 11. Key Workflows

### Patient onboarding (implemented)
```mermaid
flowchart TD
  Signup[Patient_Registration] --> Login[AuthJS_Login]
  Login --> Profile[Patient_Profile_Update]
  Profile --> Risk[Risk_Check_Flow]
  Risk --> Persist[RiskAssessment_DB]
  Persist --> NurseQueue[Nurse_Triage_Queue]
```

### Prescription generation (implemented)
1. Doctor opens a risk assessment page (by `riskId`).
2. Doctor selects diagnostic tests in the builder (`PrescriptionBuilderClient`).
3. Optional audio is recorded, base64 encoded (server action path) or uploaded as `audioFile` (API path).
4. Server renders HTML → PDF buffer (Puppeteer), then uploads to Cloudinary as a raw asset.
5. A signed/private download URL is generated as needed.
6. DB record `PrescriptionRecord` is created.

### OCR + AI analysis (implemented)
1. Patient uploads document to Cloudinary.
2. OCR extracts text (Vision) either via `/api/ocr` or intake routes that call OCR.
3. Gemini extracts structured entities and caches `PatientHistoryDetails`.
4. Patient’s longitudinal analysis cache (`ReportAnalysis`) updates incrementally when new reports arrive.

### Journey timeline synthesis (implemented)
`GET /api/patient/journey`:
- builds `events[]` from history + assessment + prescriptions
- computes `milestones[]` based on presence and AI-derived improvement signals
- returns UI-ready timeline objects

### Cart & checkout flow (implemented + UI-only)
- Cart persists locally in Zustand storage (`heal-cancer-cart`).
- On login, pending cart items stored in sessionStorage are merged into cart (PostLoginHandler).
- Checkout is present as UI components but has no payment/order persistence in current backend.

---

## 12. Maps Integration (Hospitals & Labs) — Implemented

### Current status
Implemented via `@react-google-maps/api` for the frontend and a secure Next.js API proxy for the Places API. 

### Architecture
```mermaid
flowchart TD
  UI[Maps_UI_Component] -->|POST lat/lng/type| ServerProxy[NextJS_API_PlacesProxy]
  ServerProxy -->|GEMINI_API_KEY| Places[Google_Places_API]
  Places --> ServerProxy --> UI
```

### Key Components & Usage
- **UI Route**: `/patient/dashboard/hospitals-and-labs`
- **API Proxy**: `POST /api/maps/nearby-places`
- **Features**:
  - Automatically fetches user location (with permission).
  - Queries nearby hospitals and laboratories within a 10km radius.
  - Interactive split layout: 70% Google Map with custom markers, 30% scrollable List View.
  - Syncs selection between the map markers and the list view.
  - Displays distances using Haversine formula calculation on the server.

### Filtering Logic Fix
- **Dual API Call Approach**: The proxy route resolves filtering limitations by making parallel calls to the Google Places API when the filter is set to "both".
- **Fallback Keyword Detection**: To ensure all facilities (like large government hospitals) are found even if not perfectly tagged by Google, the backend uses broad keywords (`"hospital clinic medical"`) alongside the strict `type="hospital"`.
- **Radius**: Increased from 5km to 10km to ensure rural or less dense areas return adequate results.
- **Limitation & Debugging**: Google Places categorization is occasionally imperfect (e.g. tagging hospitals as `health` or `establishment`). The backend uses a custom `determineType` helper to inspect both `place.types` and `place.name` to assign the correct marker. If facilities are missing, future developers should check the raw Google API response in the backend to adjust the fallback keywords.

### Security Practices
- **API Key Proxying**: The Google Places API (`nearbysearch`) is called strictly server-side inside the `/api/maps/nearby-places` proxy route, preventing exposure of the backend Places API access to the client.
- **Shared Key Usage**: By project convention, `process.env.GEMINI_API_KEY` is securely injected into the client only for loading the Maps JavaScript API script, while the heavy lifting and data fetching are handled by the backend proxy.

### Future enhancements (planned)
- AI recommendations: match patient risk bucket + profile to facility types
- Enhanced filters: specialty, insurance, opening hours rating thresholds

---

## 13. E-commerce Pharmacy Module

### Implemented scope
- **Medicines browsing**: listing + category + detail pages under `src/app/(site)/medicines/*`
- **Search UI**: `src/components/medicine/MedicineSearchBar.tsx`
- **Cart**: Zustand persistent store + UI components under `src/components/cart/*`

### Checkout flow (UI-only, per project scope)
What exists:
- cart totals, quantity updates, checkout UI components

What does **not** exist yet:
- Order model and persistence
- Payment provider integration (Stripe/Razorpay/etc.)
- Inventory reservation and fulfillment

### Recommended next backend steps (roadmap)
- Add `Order`, `OrderItem`, `Payment` models and APIs
- Add a payment provider and webhook verification
- Add audit logs for medication purchases and refunds

---

## 14. Deployment & Environment Setup

### Local setup (typical)
1. Install dependencies: `npm install`
2. Configure environment variables (see below)
3. Prisma:
   - generate: `npx prisma generate`
   - migrate: `npx prisma migrate deploy` (or `dev` in local)
4. Run: `npm run dev`

### Environment variables (observed in code)
| Variable | Used for | Where |
|---|---|---|
| `DATABASE_URL` | Neon Postgres connection string | `src/lib/prisma.ts`, Prisma datasource |
| `GEMINI_API_KEY` | Gemini API access | `src/lib/gemini.ts`, AI routes |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary config | `src/lib/cloudinary.ts`, upload routes |
| `CLOUDINARY_API_KEY` | Cloudinary config | same |
| `CLOUDINARY_API_SECRET` | Cloudinary config | same |
| `GOOGLE_CLIENT_EMAIL` | Vision credentials (prod) | `src/lib/ocr.ts` |
| `GOOGLE_PRIVATE_KEY` | Vision credentials (prod) | `src/lib/ocr.ts` |
| `GOOGLE_PROJECT_ID` | Vision credentials (prod) | `src/lib/ocr.ts` |
| `GOOGLE_APPLICATION_CREDENTIALS` | Vision ADC fallback | `src/lib/ocr.ts` |
| `NEXTAUTH_SECRET` / `AUTH_SECRET`* | Auth.js JWT signing | NextAuth runtime |
| `CLERK_*`* | Clerk configuration keys | Clerk runtime |

\*These are standard for the libraries; confirm your exact naming from your `.env` files before production deploy.

### Production deployment (Vercel + Neon + Cloudinary + Clerk)
- Deploy Next.js on Vercel.
- Use Neon for Postgres; ensure pooled/serverless config is compatible with edge/runtime constraints.
- Ensure Gemini and Vision credentials are stored as encrypted env vars (and private keys have newline normalization where needed).

### CI/CD expectations
- `npm run build` runs `prisma generate` before `next build` (per `package.json`), so CI must include Prisma schema availability and env variables as needed for generate step.

---

## 15. Coding Standards

### Naming conventions
- Feature folders by domain: `patient`, `doctor`, `nurse`, `blogs`, `upload`
- Route handlers use the App Router convention: `src/app/api/<domain>/route.ts`

### Server vs client boundaries
- Client components are explicitly marked with `"use client"` (e.g., `PrescriptionBuilderClient`).
- Server actions are `"use server"` and should keep secrets and privileged operations server-side.

### Validation
- Zod is used in several routes/actions:
  - patient registration schema: `src/lib/validations/patientAuth`
  - patient profile schema: `src/lib/validations/patient-profile`
  - doctor prescription server action: Zod schema inside `generate-prescription.ts`

### Security practices (current patterns + recommendations)
- Enforce role checks on every privileged API route (already implemented in most endpoints).
- Avoid returning sensitive identifiers where not required (see “Additional Features & Edge Cases”).
- Validate file types and sizes on uploads (implemented in patient avatar and patient upload endpoints).

---

## 16. Performance & Optimization

### Server components and API boundaries
- Prefer server components for data fetching on dashboard pages where feasible.
- Keep heavy operations (PDF rendering, AI calls) server-side and asynchronous when possible.

### Caching strategies (implemented)
- `PatientHistoryDetails` acts as a cache for structured extraction per `historyId`.
- `ReportAnalysis` caches longitudinal analysis per patient and supports incremental updates by diffing `reportIds`.

### Media & image optimization
- `next.config.ts` allows remote image patterns (Unsplash, Cloudinary, Clerk, Dicebear).
- Patient avatars are transformed at upload time via Cloudinary for consistent sizing.

### API optimization considerations
- Rate limit AI endpoints to control spend.
- Add request timeouts/retries for external services (Cloudinary helper already retries timeouts once).

---

## 17. Future Roadmap

- **AI-powered hospital recommendations** (build on planned Maps module)
- **Real-time appointment booking** (calendar integration + availability)
- **Advanced analytics dashboards** (risk funnels, turnaround time, cohort outcomes)
- **Personalized treatment insights** (guideline-based explanations + patient-specific reminders)

---

## Additional Features & Edge Cases

This section captures important behaviors and edge cases that don’t fit cleanly into the predefined sections but are present (or implied) in the repo.

### Dual password hashing strategies (implemented)
- Patients: `bcryptjs` hashing/verify (e.g., `src/app/api/patient/registration/route.ts`, `src/auth.ts`)
- Staff users: `argon2` hashing/verify (e.g., `src/app/api/dashboard/users/route.ts`, `src/auth.ts`)

### PatientHistory uniqueness vs multiple events (implemented pattern)
`PatientHistory.patientId` is unique, and several intake routes use **upsert**, meaning:
- new submissions overwrite previous history fields
- the timeline currently treats history records as multiple events in places, but DB schema suggests one record per patient

If the product requires multiple report uploads over time, consider migrating to \(1:N\) history records per patient.

### Patient ID recovery returns full ID (implemented)
`POST /api/patient/recover-id` returns both `maskedId` and `fullId`. This is convenient for demo flows but is a security risk in production; prefer sending the full ID only via verified email/SMS.

### OCR endpoint auth (implemented)
`POST /api/ocr` currently does not require authentication; if OCR is a paid service or handles PHI, consider requiring session auth and logging access.

---

## Coverage Checklist

- **Core platform framing**: Introduction, roles, vision (documented)
- **Technology stack**: Next.js 16, React 19, Tailwind, Zustand, Prisma/Neon, Clerk, Auth.js, Cloudinary, Gemini, Vision (documented)
- **System architecture**: layers + diagrams + end-to-end flow (documented)
- **Folder structure**: feature-based mapping (documented)
- **Authentication**:
  - Clerk admin auth + middleware (documented)
  - Auth.js credentials + JWT + role redirects (documented)
- **Database schema**:
  - Patient model (documented)
  - RiskAssessment model (documented)
  - PrescriptionRecord model (documented)
  - ReportAnalysis model (documented)
  - Role enum (documented)
  - Relationships (documented)
- **Core features**:
  - Patient dashboard/profile/reports/journey (documented)
  - Doctor dashboard + prescription builder + treatment (documented)
  - Nurse triage workflow (documented)
  - Lab dashboard scaffold (documented)
  - Admin dashboards (users/doctors/blog approvals/data) (documented)
  - Blog system (draft → submit → approve/reject → publish; feature toggle) (documented)
  - Medicines catalog (documented)
  - Cart (Zustand persistence + post-login restore) (documented)
- **AI & OCR workflows**:
  - OCR extraction (documented)
  - Gemini structured extraction caching (`PatientHistoryDetails`) (documented)
  - Patient longitudinal caching + incremental updates (`ReportAnalysis`) (documented)
  - Patient journey summary analysis endpoint (documented)
- **Patient lifecycle**:
  - 6-stage progression algorithm (documented)
  - real-world narrative flow (documented)
- **API reference**:
  - Patient APIs (documented)
  - Doctor APIs (documented)
  - Nurse APIs (documented)
  - AI/OCR APIs (documented)
  - Upload APIs (documented)
  - Blog/Admin APIs (documented)
  - request/response examples (documented)
- **Maps integration**: planned design + security + future enhancements (documented)
- **E-commerce checkout**: UI-only scope clearly stated (documented)
- **Deployment & env**: env vars, local setup, Vercel guidance (documented)
- **Coding standards**: boundaries, validation, security notes (documented)
- **Performance**: caching + media optimization + API considerations (documented)
- **Additional edge cases**: hashing split, history uniqueness, ID recovery, OCR auth (documented)

---

## 18. Risk Engine (v5 Clinical Scoring System)

A deterministic, clinically-aligned cancer risk scoring engine has been implemented. The system evaluates structured questionnaire inputs (Q1–Q16), applies weighted scoring, multipliers, and hard override conditions to classify patients into risk categories (HIGH, MEDIUM, LOW, NONE).

### Architecture
- **Type**: Unified Scoring Engine
- **Pattern**: Deterministic rule-based evaluation with short-circuit overrides
- **Data flow**:
  1. Filter questions by gender
  2. Collect numeric answers
  3. Validate input schema
  4. Calculate set scores (S1, S2, S3)
  5. Apply multipliers
  6. Compute total score
  7. Check hard overrides (short-circuit)
  8. Evaluate thresholds (ordered)
  9. Attach investigation flags
  10. Return structured response

### Question Schema
All questions follow a strict schema aligned with the scoring engine.
- **Fields**:
  - `id` (q1–q16)
  - `text`
  - `set` (S1, S2, S3)
  - `applicableTo` (male, female)
  - `options` (label + numeric value)
  - `parent` (for sub-questions)
  - `showIf` (conditional rendering logic)
- **Rules**:
  - All answers must map to numeric values (no string-based scoring)
  - Q13 & Q14 are shown only if Q5 > 0
  - Q15 is shown only if Q3 > 0
  - Q16 is always shown
  - Q9 and Q10 are merged into a single variable: `q9q10`

### Scoring Logic
- **Set Definitions**:
  - S1 = q1 + q2 + q3 + q15 + q16
  - S2 = q4 + q5 + q6 + q7 + q13 + q14
  - S3_base = q8 + q9q10 + q11 + q12
- **Multipliers**:
  - Family history (q11 >= 4) with symptoms adds +6
  - Tobacco use (q12 >= 4) with oral lesion (q4 > 0) adds +4
- **Total Score**: TOTAL = S1 + S2 + S3

### Overrides
Hard overrides immediately classify the patient as HIGH risk regardless of total score.
- **Conditions**:
  - q2 >= 8 (Post-menopausal bleeding)
  - q3 >= 6 (Repeated haemorrhage)
  - q1 >= 8 (Severe lump)
  - q7 >= 5 (Progressive dysphagia)
  - q4 >= 6 (Oral cancer pattern)
  - q6 >= 4 AND q2 >= 5 (Gynecological malignancy pattern)
  - q5 >= 3 AND q14 >= 4 AND S1 > 0 (Systemic malignancy pattern)
- **Rule**: Overrides must be evaluated BEFORE threshold logic and must short-circuit execution.

### Thresholds
- **HIGH**:
  - S1 >= 8
  - S1 >= 5 AND S2 >= 6
  - TOTAL >= 28
  - TOTAL >= 18
- **MEDIUM**:
  - S2 >= 8
  - S2 >= 5 AND S3 >= 4
  - TOTAL >= 12
  - S2 >= 3 OR (S2 >= 2 AND S3 >= 3)
  - TOTAL >= 6
- **LOW**:
  - TOTAL > 0 (risk factors only)
- **NONE**:
  - TOTAL = 0
- **Priority Rule**: Thresholds must be evaluated in strict order (top-down).

### Investigation Flag
- **Condition**: q9q10 >= 3 AND (S1 >= 5 OR S2 >= 5)
- **Purpose**: Marks patients who are unscreened and symptomatic for urgent diagnostic attention

### Output Contract
- **Fields**: risk_level, scores (S1, S2, S3, TOTAL), override_flags, multiplier_flags, investigation_flag, recommended_action

### Design Decisions
- Clinical scoring logic preserved as source of truth
- Question schema normalized for consistency and scalability
- Gender handled via filtering instead of separate engines
- Sub-question dependencies explicitly enforced
- Deterministic scoring preferred over probabilistic models for auditability

### Versioning
- **Version**: v5
- **Change Summary**:
  - Aligned question schema with scoring engine
  - Introduced strict numeric answer mapping
  - Merged Q9 and Q10 into q9q10
  - Implemented parent-child dependency logic
  - Refined override and threshold execution order
