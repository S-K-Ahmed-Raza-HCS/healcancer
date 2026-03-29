# System Architecture: Hospital (Heal Cancer) Project

## Table of Contents
1. [Project Introduction](#1-project-introduction)
2. [Technology Stack](#2-technology-stack)
3. [System Overview](#3-system-overview)
4. [Authentication & RBAC](#4-authentication--rbac)
5. [Database Schema](#5-database-schema)
6. [Patient Lifecycle & Data Flow](#6-patient-lifecycle--data-flow)
7. [API Reference](#7-api-reference)
8. [Key Workflows](#8-key-workflows)
9. [Deployment & Operations](#9-deployment--operations)
10. [Developer Onboarding](#10-developer-onboarding)
11. [Coding Conventions](#11-coding-conventions)

---

## 1. Project Introduction

**Purpose**: A specialized health-tech platform focused on oncology that bridges the gap between raw medical documentation and structured clinical data using AI (Gemini) and OCR (Google Vision). It provides dedicated interfaces for patients, doctors, nurses, and administrators to manage the cancer care journey.

**Target Users**:
- **Patients & Relatives**: Personal health tracking and AI-powered report analysis
- **Oncologists**: Clinical patient review and digital prescription builder
- **Nurses**: Patient risk assessment and triage management
- **Administrators**: User management and educational content (blogs) moderation

---

## 2. Technology Stack

### 2.1 Core Framework
- **Next.js 15+** with App Router and React 19
- **TypeScript** for type safety
- **Server Components** for performance, **Client Components** for interactivity

### 2.2 Frontend Stack
- **Styling**: Tailwind CSS 4, Framer Motion, GSAP
- **Component Library**: shadcn/ui (Radix UI primitives)
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Icons**: lucide-react
- **Rich Text**: Tiptap

### 2.3 Backend & Data
- **Database**: PostgreSQL (Neon Serverless)
- **ORM**: Prisma
- **Authentication**: Clerk (admin) + Auth.js (NextAuth) for healthcare roles
- **Storage**: Cloudinary (images & PDFs)

### 2.4 AI & Services
- **OCR**: Google Cloud Vision
- **AI Analysis**: Google Gemini 2.0 Flash
- **PDF Generation**: Puppeteer

---

## 3. System Overview

### 3.1 Architecture Diagram

```mermaid
graph TD
    subgraph Frontend
        LB[Landing Page / Site]
        PA[Patient Workspace]
        DR[Doctor Workspace]
        NR[Nurse Workspace]
        LO[Lab Owner Workspace]
        AD[Admin Dashboard]
    end

    subgraph Logic_Layer
        MA[Middleware - Clerk]
        AS[Auth.js - NextAuth]
        SA[Server Actions]
        API[API Routes]
    end

    subgraph Services
        OCR[Google Cloud Vision OCR]
        AI[Google Gemini 2.0 Flash]
        CLD[Cloudinary Storage]
    end

    subgraph Data_Layer
        PR[Prisma ORM]
        DB[(Neon PostgreSQL)]
    end

    LB --> MA
    PA --> AS
    DR --> AS
    NR --> AS
    LO --> AS
    AD --> MA
    
    SA --> PR
    API --> PR
    API --> OCR
    API --> AI
    API --> CLD
    PR --> DB
```

### 3.2 Folder Structure

```
src/
├── app/                    # App Router routes & APIs
│   ├── (site)/            # Public marketing pages
│   ├── (authenticated)/   # Shared patient dashboard shell
│   ├── patient/           # Patient-specific routes
│   ├── doctor/            # Doctor routes
│   ├── nurse/             # Nurse routes
│   ├── lab/               # Lab owner routes
│   ├── dashboard/         # Admin dashboard (Clerk)
│   └── api/               # API endpoints
├── components/            # UI components
│   ├── ui/                # Base shadcn components
│   ├── auth/              # Authentication forms
│   ├── patient/           # Patient-specific components
│   ├── doctor/            # Doctor-specific components
│   ├── dashboard/         # Layout components
│   ├── cancer/            # Clinical components
│   ├── medicine/          # Medicine-related
│   ├── blog/              # Blog features
│   └── ocr/               # OCR-related
├── actions/               # Server Actions
├── lib/                   # Utilities & third-party integrations
│   ├── schemas/           # Zod schemas
│   ├── auth.ts            # Multi-auth initialization
│   ├── gemini.ts          # AI client
│   ├── cloudinary.ts      # Storage client
│   └── ocr.ts             # OCR client
├── types/                 # TypeScript definitions
├── auth.ts                # NextAuth configuration
├── auth.config.ts         # Auth.js strategy config
├── middleware.ts          # Route protection
└── prisma/                # Database schema & migrations
```

### 3.3 Navigation & Route Structure

**Public Routes** (`(site)` group):
- Full caching strategy for optimal Vercel performance
- Zero authentication friction
- Includes: Home (`/`), About, Services, Contact, Blog, **Medicines** (`/medicines`)
- Navbar integration: Medicines link added adjacent to Blogs in both desktop and mobile views

**Authenticated Routes**:
- Patient: `(authenticated)` group with sidebar navigation (Reports-first philosophy)
- Doctor: `/doctor/*` with role protection at layout level
- Nurse: `/nurse/*` with triage-focused navigation
- Lab Owner: `/lab/*` for report management
- Admin: `/dashboard/*` (Clerk-protected)

**Key Navigation Patterns**:
- Route groups (`(site)`, `(authenticated)`) for layout branching
- Middleware-based protection (`src/middleware.ts`)
- Layout-level role verification (redirects if unauthorized)
- Sidebar active state via `usePathname()`

---

## 4. Authentication & RBAC

### 4.1 Hybrid Authentication Strategy

**Clerk**: Handles `SUPERADMIN` and `ADMIN` roles for administrative tasks and blog moderation.

**Auth.js (NextAuth)**: Handles healthcare roles (`DOCTOR`, `NURSE`, `LAB_OWNER`) and `PATIENT` roles with custom database logic (credentials provider, bcrypt password hashing).

### 4.2 Roles & Permissions

| Role | Access Level | Primary Workspace |
|------|-------------|-------------------|
| SUPERADMIN | Full system control, user management | `/dashboard` |
| ADMIN | Content management and site administration | `/dashboard` |
| DOCTOR | Patient history review, treatment planning | `/doctor/dashboard` |
| NURSE | Patient risk assessment triage | `/nurse/dashboard` |
| LAB_OWNER | Medical report generation, result uploads | `/lab/dashboard` |
| PATIENT | Personal health record management | `/` |

### 4.3 Security Enforcement

- **Middleware** (`src/middleware.ts`): Prevents unauthenticated access, Clerk-based route protection
- **Layout Level Role Checks**: Each workspace directory has root layout verifying session role before rendering
- **Patient Workspace**: Uses `(authenticated)` route group for shared dashboard features
- **Password Hashing**: `bcryptjs` with salt rounds (default 10)

**Example Layout Check**:
```typescript
const session = await auth()
if (!session || session.user.role !== "PATIENT") {
  redirect("/patient/login")
}
```

---

## 5. Database Schema

### 5.1 Core Models

#### Patient
```prisma
model Patient {
  id                 String   @id @default(cuid())
  patientId          String?  @unique
  name               String
  email              String   @unique
  password           String
  profileImageUrl    String?
  gender             String?
  dob                DateTime?
  medicalData        Json?    // allergies, meds, surgeries
  lifestyle          Json?    // smoking, diet, etc.
  role               Role     @default(PATIENT)
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
}
```

#### RiskAssessment
```prisma
model RiskAssessment {
  id        String   @id @default(cuid())
  name      String   // Patient full name
  email     String?
  phone     String?
  bucket    String   // URGENT, MEDIUM, etc.
  status    Int      // 0=New, 1=Contacted, 2=Escalated
  data      Json     // Form responses
  patient   Patient? @relation(fields: [patientId], references: [id])
  patientId String?
  createdAt DateTime @default(now())
}
```

#### PrescriptionRecord
```prisma
model PrescriptionRecord {
  id         String   @id @default(cuid())
  pdfUrl     String   // Cloudinary URL
  audioUrl   String?  // Cloudinary URL
  tests      Json     // Diagnostic tests/medications
  diagnosis  String
  followUpDate DateTime?
  doctorId   String
  patientId  String
  createdAt  DateTime @default(now())
}
```

#### ReportAnalysis (Caching)
```prisma
model ReportAnalysis {
  id              String   @id @default(cuid())
  patientId       String
  analysis        Json     // Gemini results
  isCached        Boolean  @default(false)
  lastAnalyzedAt  DateTime @default(now())
  reportsCount    Int      @default(0)
  assessmentsCount Int     @default(0)
}
```

#### Role Enum
```prisma
enum Role {
  SUPERADMIN
  ADMIN
  DOCTOR
  NURSE
  LAB_OWNER
  PATIENT
}
```

---

## 6. Patient Lifecycle & Data Flow

### 6.1 Patient Journey Stages

1. **Risk Assessment**: Onboarding phase (RiskAssessment model)
2. **Oncology Consultation**: Identification phase (Doctor consultations → PrescriptionRecord)
3. **Treatment Planning**: Execution phase (Prescriptions and history)
4. **Continuous Care**: Maintenance phase (Medicines, reports, AI-driven monitoring)
5. **Health Tracking**: Reports-first workflow (Medical Calendar and Analysis)

### 6.2 Data Integration & AI Workflows

**Dashboard Intelligence**:
- Specialized `/api/patient/dashboard` aggregates cross-module data (Appointments, Prescriptions, RiskAssessments) into minimal, action-first summary
- Streaming architecture using Next.js Server Components and Suspense

**AI-Driven Workflows**:
1. **OCR Extraction**: Extracts raw text from prescriptions and reports via Google Cloud Vision
2. **History Categorization**: Gemini categorizes text into drugs, procedures, and surgeries
3. **Timeline Analysis (Incremental)**: Aggregates all history and assessments. Uses `ReportAnalysis` caching layer to avoid redundant calls. If new reports/assessments detected, Gemini performs incremental update by merging new findings with cached insights.
4. **Assessment-First Trigger**: Health Intelligence can trigger with zero clinical reports if Risk Assessment present, analyzing solely on triage data.
5. **Database Integration**: Structured clinical data + persistent AI-augmented insights for long-term tracking

**Example Data Flow**:
```mermaid
sequenceDiagram
    participant P as Patient
    participant F as Frontend
    participant A as API Route
    participant O as OCR Service
    participant G as Gemini AI
    participant D as Database

    P->>F: Uploads Prescription
    F->>A: Send Image URL
    A->>O: Extract Text
    O-->>A: Raw Text
    A->>G: Analyze & Categorize
    G-->>A: JSON (Drugs, Tests, etc.)
    A->>D: Save PatientHistory
    D-->>F: Success
    F-->>P: Analysis Complete
```

---

## 7. API Reference

### 7.1 Authentication APIs

#### Clerk (Admin)
- Managed via `/api/auth/*` (Clerk)
- Middleware: `clerkMiddleware()` in `src/middleware.ts`

#### NextAuth (Patient/Doctor)
- Credentials provider at `/api/auth/*`
- Payload: `{ patientId/email, password }`
- Logic: Query Patient/Doctor table → `bcrypt.compare` → return session with `{ id, patientId/email, role }`
- CSRF protection enabled

### 7.2 Patient APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/patient/registration` | POST | Registers new patient. Validates payload with `patientRegisterSchema`. Generates unique `patientId` (format: `HCS-XXXX-YY`). Hashes password with bcrypt (12 rounds). Returns `{ message, patientId }`. |
| `/api/patient/recover-id` | POST | Recovers forgotten Patient ID via email or phone. Validates with `forgotPatientIdSchema`. Returns `{ message, maskedId, fullId }`. Used by `/patient/forgot-id` page. |
| `/api/patient/history` | GET | Fetches patient's medical history |
| `/api/patient/profile` | GET/POST | Fetch or update extended medical/personal/lifestyle data (22 fields). Includes progress tracking. |
| `/api/patient/reports-with-analysis` | GET | Consolidated clinical events + triggers incremental Gemini AI analysis. Returns `{ reports, events, analysis, isCached }`. Uses `ReportAnalysis` caching layer. |
| `/api/patient/dashboard` | GET | Minimal action-driven summary: `{ name, patientId, profileImage, location, phone, nextAppointment, nextMedicine, urgentAlert }`. |
| `/api/patient/journey` | GET | Synthesizes chronological timeline from 4 data sources: PatientHistory (reports), PrescriptionRecord (consultations), RiskAssessment (assessments), ReportAnalysis (health scores). Returns `{ events[], milestones[] }`. Implements 6-stage progress algorithm. Tag: `patient-journey`. |
| `/api/patient/contact` | POST | Routes queries to assigned nurse/doctor |

**Authentication**: All patient endpoints require `role === "PATIENT"`

### 7.3 Doctor & Clinical APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/doctor/patients` | GET | List of patients |
| `/api/doctor/treatment-plan` | POST | Create treatment plan `{ patientHistoryId, diagnosis, medications, notes, followUpDate }` |
| `/api/doctor/prescription` | POST (FormData) | Generate prescription: `riskAssessmentId`, `tests` (JSON), `notes`, `audioFile`. Returns `{ success, pdfUrl, audioUrl, recordId }` |

**Server Action**: `generatePrescription` (in `src/actions/doctor/generate-prescription.ts`) renders HTML → Puppeteer PDF → Cloudinary upload → creates PrescriptionRecord.

### 7.4 Nurse & Risk Assessment APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/nurse/risk-assessments` | GET | Returns assessments sorted by urgency: URGENT → DANGEROUS → MEDIUM → LOW |
| `/api/nurse/update-risk-status` | PATCH | Update status: `{ riskId, status }` (0=Not Contacted, 1=Contacted, 2=Escalated) |
| `/api/risk-men` | POST | Men's risk check |
| `/api/risk-women` | POST | Women's risk check |

**Server Action**: `updateRiskAssessmentStatus(id, status)` updates DB and revalidates `/nurse/dashboard`.

### 7.5 AI, OCR & Utility APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ocr` | POST | Extract text from image URL via Google Cloud Vision |
| `/api/ai/analyze-history` | POST | Gemini categorizes OCR text into drugs, tests, procedures |
| `/api/ai/analyze-reports` | POST | Comprehensive Gemini analysis of all reports + risk assessments. Returns summary, risk level, issues, health stability trends |
| `/api/upload` | POST | General image upload (Admin only) |
| `/api/upload/patient-avatar` | POST | Patient profile picture upload |

### 7.6 Blog APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/blogs` | GET | List blogs |
| `/api/blogs` | POST | Create/update blog (Clerk Admin session required) |

---

## 8. Key Workflows

### 8.1 Patient Registration & Onboarding

1. Patient fills risk assessment (creates `RiskAssessment` with `status: 0`)
2. Nurse triages: marks contacted (`status: 1`) or escalates (`status: 2`)
3. If escalated, doctor creates `PrescriptionRecord` (PDF + audio)
4. Patient history populated via OCR analysis of prescriptions
5. `ReportAnalysis` triggered for AI insights

### 8.2 Prescription Generation

1. Doctor uses `PrescriptionBuilderClient` drag-and-drop interface
2. Adds tests (Imaging, Blood, Biopsy, Genetic), notes, diagnosis
3. Records audio instructions (up to 1 min)
4. clicks "Generate":
   - `generatePrescription` action called
   - Puppeteer renders HTML → A4 PDF
   - PDF & audio uploaded to Cloudinary
   - `PrescriptionRecord` created with URLs and metadata
5. Patient can view/download from portal

### 8.3 Reports & AI Analysis

1. Patient uploads medical reports/images
2. OCR extracts text → stored as `PatientHistory`
3. On-demand or scheduled: `/api/ai/analyze-reports` called
4. Gemini analyzes all reports + risk assessments
5. Results cached in `ReportAnalysis` with `isCached: true`
6. `ReportAnalysis` component displays with tabs: Overview, Trends, Improvements
7. Incremental analysis triggered when new reports added (via `reportsCount` comparison)

### 8.4 Journey Timeline Synthesis (6-Stage Progress Algorithm)

The `/api/patient/journey` endpoint implements a sophisticated 6-stage progress tracking system that synthesizes the patient's treatment journey from four existing data models. This algorithm provides visual progress indicators and dynamical milestones.

#### Data Sources:

1. **PatientHistory** → contributes `"report"` events (medical records from OCR)
2. **PrescriptionRecord** → contributes `"consultation"` events (doctor visits + prescriptions)
3. **RiskAssessment** → contributes `"assessment"` events (initial triage)
4. **ReportAnalysis** → provides `healthScore` metrics and AI-generated insights

#### 6 Stages (in order):

1. **Assessment**: Initial risk evaluation
   - Trigger: Existence of any `RiskAssessment` record
   - Progress: 100% when at least one assessment exists
   - Icon: `ClipboardCheck`
   - Color: Blue

2. **Consultation**: Doctor consultation
   - Trigger: Existence of any `PrescriptionRecord`
   - Progress: 100% when consultation occurred
   - Icon: `Stethoscope`
   - Color: Emerald

3. **Treatment**: Active treatment phase
   - Trigger: Presence of `PatientHistory` records OR `PrescriptionRecord` with tests
   - Progress: Percentage based on count of treatment events (prescriptions + history entries)
   - Icon: `Pill`
   - Color: Purple

4. **Reports**: Ongoing monitoring via lab reports
   - Trigger: Existence of `PatientHistory` entries
   - Progress: Scales with number of report entries (more reports = higher percentage)
   - Icon: `FileText`
   - Color: Amber

5. **Monitoring**: AI-driven health tracking
   - Trigger: Existence of `ReportAnalysis` with confidence scores
   - Progress: Derived from Gemini's analysis confidence scale (0-100)
   - Icon: `ActivitySquare`
   - Color: Rose

6. **Recovery**: Recovery status determination
   - Trigger: Algorithmic determination based on:
     - `ReportAnalysis.improvement === true`
     - `riskLevel !== "HIGH"`
     - `criticalIssues.length === 0`
   - Progress: 100% if recovery criteria met, otherwise active/upcoming
   - Icon: `HeartPulse`
   - Color: Indigo

#### Algorithm Logic (Server-side):

```typescript
// Pseudocode
const stages = [
  { key: 'assessment', condition: hasRiskAssessment, percentage: 100 },
  { key: 'consultation', condition: hasPrescription, percentage: 100 },
  { key: 'treatment', condition: hasTreatmentData, percentage: treatmentEventCount },
  { key: 'reports', condition: hasReports, percentage: reportCount * scalingFactor },
  { key: 'monitoring', condition: hasAnalysis, percentage: analysis.confidence },
  { key: 'recovery', condition: meetsRecoveryCriteria, percentage: 100 or 0 }
]

const latestActiveIndex = stages.findIndex(s => !s.condition) - 1
stages.forEach((stage, idx) => {
  if (idx < latestActiveIndex) stage.status = 'completed'
  else if (idx === latestActiveIndex) stage.status = 'active'
  else stage.status = 'upcoming'
})
```

#### Client-side Consumption:

- Page: `src/app/patient/(authenticated)/journey/page.tsx` fetches data server-side
- Client: `JourneyDashboardClient` manages filter state (`activeFilter`, `selectedDate`)
- Components:
  - `TreatmentProgressTimeline`: Renders the 6-stage horizontal progress
  - `TimeFilterTabs`: Filter timeline by time range
  - `JourneyCalendar`: Interactive calendar with event-type colored dots
  - `ProgressGraph`: Lazy-loaded Recharts line chart of `healthScore` over time
  - `TreatmentTimeline`: Scrollable chronological list of events with staggered animations

#### Caching & Revalidation:

The endpoint uses Next.js cache tagging: `next: { tags: ['patient-journey'] }`. When underlying data changes (e.g., new prescription uploaded), calling `revalidateTag('patient-journey')` invalidates the cache.

---

### 8.5 E-Commerce Pharmacy Module

A comprehensive medicines shopping experience was added, expanding the platform beyond oncology into general healthcare wellness.

#### Public Pharmacy Portal (`/medicines`)

- **Landing Page** (`src/app/(site)/medicines/page.tsx`):
  - Hero search bar with debounced lookup (500ms) and glowing focus effect
  - Health categories carousel: Diabetes, Heart Care, Stomach Care, Liver Care, Bone/Joint/Muscle, Kidney, Derma, Respiratory, Eye
  - Featured health checkup packages (e.g., Tata 1mg packages)
  - Featured brands carousel
  - Navigation to category and product pages

- **Category Pages** (`/medicines/[category]`):
  - Grid layout of products in the selected category
  - Breadcrumb navigation
  - Product count badge
  - Mock data for 4 fitness/health products (Phase 1 implementation)
  - Responsive grid (1-4 columns based on viewport)

- **Product Detail Pages** (`/medicines/[category]/[id]`):
  - 3-column responsive layout: Image gallery (left), Product info (center), Purchase card (right)
  - Features:
    - Image gallery with thumbnail strip and hover zoom
    - Category badge, authentic product badge, product name, brand, rating
    - Product highlights, benefits, dosage information, safety warnings
    - Ingredients section with cards
    - Legal disclaimer
    - Sticky purchase card with price, discount, quantity selector (max 5), "Add to Cart" button
    - Shows delivery timeframe estimate
    - Handles post-login redirect via sessionStorage if user not authenticated

#### Shopping Cart System (`/cart`)

- **State Management**: Zustand store (`src/store/cartStore.ts`) with localStorage persistence (key: `heal-cancer-cart`)
  - Interface: `CartItem { id, name, price, originalPrice, discount, stock, pack, quantity, image }`
  - Actions: `addItem`, `removeItem`, `updateQuantity`, `clearCart`
  - Auto-merges quantities for duplicate items
  - Total item count computed reactive

- **Cart Page** (`src/app/(site)/cart/page.tsx`):
  - Protected route (requires patient authentication)
  - Uses `CartContainer` component
  - Displays cart items as `CartItemCard`s with totals
  - Coupon section (placeholder for future implementation)
  - Address card (placeholder)
  - `CheckoutCard` with price summary (subtotal, discount, delivery)
  - Empty state with "Browse Medicines" CTA
  - Cross-sell `UpsellCard` for health checkup packages
  - Terms & conditions disclaimer

- **Post-Login Cart Merge**:
  - When unauthenticated user adds to cart, pending item stored in `sessionStorage`
  - `PostLoginHandler` component (rendered globally after login) reads `sessionStorage` and adds item to `cartStore`
  - User redirected back to product page or cart

#### Component Library (Medicine & Cart)

The implementation includes 30+ components across four domains (medicine display, product details, cart UI, journey). See FRONTEND_ARCHITECTURE_AND_DESIGN.md for full component catalog.

#### Assets

11 new health category images added to `/public/images/`:
- Protein powder product images (3 variants)
- Health concern images: diabetes, heart care, stomach pain, liver pain, knee/bone/joint pain, kidney, derma care, respiratory care, eye care

All images optimized as WebP/JPG for fast loading.

#### Assets

11 new health category and product images added to `/public/images/` on 2026-03-29:

**Category Images** (health concerns):
- `dermo_care.jpg` - Dermatology/skin care (62 KB)
- `diabetes.webp` - Diabetes management (19 KB)
- `eye_care.jpg` - Eye care (125 KB)
- `heart_carre.webp` - Cardiac care (17 KB)
- `kidney_image.jpg` - Kidney health (56 KB)
- `knee_bone_joint_pain.jpg` - Orthopedics (74 KB)
- `liver_pain.jpg` - Liver health (21 KB)
- `respiratory_care.jpg` - Respiratory care (20 KB)
- `stomatch_pain.jpg` - Gastroenterology (39 KB)

**Product Images** (supplements):
- `protein powder 1.webp` - Protein supplement variant 1 (10 KB)
- `protein powder 2.webp` - Protein supplement variant 2 (10 KB)
- `protein powder 3.webp` - Protein supplement variant 3 (11 KB)

All images are optimized WebP/JPG format for fast loading. Current total static assets: ~500 KB.

#### Data Flow (Phase 1)

Currently uses mock product data embedded in pages. Designed for Phase 2 integration with real product API (`/api/products?category=`). The architecture supports:
- Server-side product catalog generation
- Real-time inventory checks
- Authenticated checkout with address management
- Order history integration with patient profile

#### Authentication Integration

- Cart functionality requires patient login
- Unauthenticated users can browse and add to cart, but checkout redirects to login
- Post-login redirect maintains context (via `sessionStorage` keys: `post_login_redirect`, `pending_cart_item`)
- Uses same NextAuth credentials as existing patient system

---

## 9. Deployment & Operations

### 9.1 Environment Configuration

Create `.env` with:

**Authentication**:
- `NEXTAUTH_SECRET`: `openssl rand -base64 32`
- `NEXTAUTH_URL`: e.g., `http://localhost:3000`
- `BCRYPT_SALT_ROUNDS`: (optional, default 10)

**Database**:
- `DATABASE_URL`: Neon PostgreSQL connection

**AI & Services**:
- `GEMINI_API_KEY`: Google AI (Gemini 2.0 Flash)
- `GOOGLE_VISION_API_KEY`: Google Cloud Vision
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

**Clerk (Admin)**:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`

### 9.2 Local Development

```bash
# 1. Clone & install
git clone <repository-url>
cd hospital
npm install

# 2. Initialize database
npx prisma generate
npx prisma db push

# 3. Start dev server
npm run dev
```

> **Note (Windows)**: If `prisma generate` fails with `EPERM`, stop Next.js dev server and retry (DLL lock issue).

### 9.3 Database Migrations

Status mapping for risk assessments:
- `0`: New/Pending
- `1`: Contacted
- `2`: Escalated

Sync schema changes:
```bash
npx prisma generate
npx prisma db push
```

### 9.4 Production Deployment (Vercel)

**Pre-deployment Checklist**:
- [ ] Set all environment variables in Vercel Dashboard
- [ ] Update database migrations on production Neon
- [ ] Verify Cloudinary production presets
- [ ] Check Google Cloud Vision & Gemini quotas

**Build**:
```bash
npm run build  # runs prisma generate + next build
```

**CI/CD**:
- PRs to `main` → Vercel Preview Deployments
- Merges to `main` → Production Deployments

**Post-deployment Verification**:
1. Landing page loads
2. Clerk auth on admin dashboard
3. Patient registration & OCR analysis
4. Cloudinary media served

---

## 10. Developer Onboarding

### 10.1 Prerequisites
- Node.js v20+ and npm
- Accounts: Clerk, Neon, Cloudinary, Google Cloud Console

### 10.2 Contribution Workflow
1. **Branch**: Use descriptive names: `feature/abc`, `bugfix/xyz`
2. **Develop**: `npm run dev` for local server
3. **Test**: Verify locally, check server/client logs
4. **PR**: Clear descriptions, include UI screenshots for visual changes

### 10.3 Adding AI Features
1. Update `prisma/schema.prisma`
2. Add utility in `src/lib`
3. Create API route or Server Action interface
4. Integrate into UI components

---

## 11. Coding Conventions

### 11.1 Naming
- **Components**: PascalCase (`PatientDashboard`)
- **Functions/Variables**: camelCase (`getPatientData`)
- **Files**: PascalCase for components, kebab-case for utilities
- **Constants**: UPPER_SNAKE_CASE

### 11.2 Styling
- Always use Tailwind CSS 4 utilities
- Prefer CSS variables for tokens (`bg-background`, `text-foreground`)
- Organized: layout → spacing → typography → colors → effects
- Responsive: mobile-first (`sm:`, `md:`, etc.)

### 11.3 State Management
- **Zustand**: Global UI state (theme, sidebar, modals)
- **React `useState`**: Local component state
- **Server State**: React `use` hook, Suspense boundaries, caching (`revalidateTag`, `cache`)

### 11.4 APIs & Server Actions
- Server Actions: `src/actions/` for mutations
- API Routes: `src/app/api/` for complex/public endpoints
- Cache aggressively with `revalidateTag`, `revalidatePath`
- Use streaming (`Suspense`) for dashboard data

### 11.5 Security
- Validate all inputs with Zod schemas
- Hash passwords server-side (`bcryptjs`)
- Use parameterized queries (Prisma protects)
- Enforce role checks at layout level
- Never expose secrets to client
- CSP headers enabled (Next.js default)

### 11.6 Error Handling
- Server Actions: throw errors, catch at component with `useActionState` or `try/catch` in async components
- API Routes: return `{ error: string }` with appropriate status codes
- Client: Display user-friendly messages, log technical details

### 11.7 Performance
- Use Next.js Image component with `width`, `height`, `priority`
- Lazy-load non-critical components (`next/dynamic`)
- Virtualize long lists (appointments, patient roster) with `react-virtuoso`
- Debounce search inputs (300ms)
- Optimistic UI updates for immediate feedback

### 11.8 Testing
- Unit: Jest + React Testing Library (component tests)
- Integration: Playwright for key user flows
- Manual: Verify in light/dark mode, mobile/tablet/desktop

---

## 12. Monitoring & Maintenance

### 12.1 Logging
- Server actions and API routes use `console.error` for errors
- AI latency tracked in `ReportAnalysis` component

### 12.2 Alerts
- AI analysis failures shown via `AnalysisStatus` component
- Session timeout warnings before logout

### 12.3 Data Retention
- Cloudinary: uploaded media retained unless manually deleted
- Database: No auto-purge; consider GDPR compliance features

---

**Maintained by**: Development Team  
**Last Updated**: March 2025  
**Review Cycle**: Quarterly
