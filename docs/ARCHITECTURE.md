# Architecture Documentation: Hospital (Heal Cancer) Project

This document provides a comprehensive overview of the architectural patterns, technology stack, system design, and data flows of the Hospital project.

## 1. System Overview

The project is built using the **Next.js 15+ (App Router)** framework, following a modern full-stack architecture. It leverages Server Components for performance and Client Components for interactivity.

### Core Technologies
- **Framework**: Next.js 15 (React 19)
- **Styling**: Tailwind CSS 4, Framer Motion, GSAP
- **Database**: PostgreSQL (Neon Serverless)
- **ORM**: Prisma
- **AI/OCR**: Google Cloud Vision (OCR), Google Gemini 2.0 Flash (Medical Record Categorization)
- **Storage**: Cloudinary (Image & PDF uploads)
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod

### System Diagram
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

---

## 2. Authentication & RBAC

The system implements a robust Role-Based Access Control (RBAC) system using a hybrid authentication strategy.

### Authentication Strategy
1.  **Clerk**: Handles `SUPERADMIN` and `ADMIN` roles for administrative tasks and blog moderation.
2.  **Auth.js (NextAuth)**: Handles healthcare roles (`DOCTOR`, `NURSE`, `LAB_OWNER`) and `PATIENT` roles with custom database logic.

### Roles and Permissions
| Role | Access Level | Primary Workspace |
| :--- | :--- | :--- |
| **SUPERADMIN** | Full system control, user management. | `/dashboard` |
| **ADMIN** | Content management and site administration. | `/dashboard` |
| **DOCTOR** | Patient history review, treatment planning. | `/doctor/dashboard` |
| **NURSE** | Patient risk assessment triage. | `/nurse/dashboard` |
| **LAB_OWNER** | Medical report generation, result uploads. | `/lab/dashboard` |
| **PATIENT** | Personal health record management. | `/` |

### Security Enforcement
- **Middleware**: Prevents unauthenticated access to system-wide paths.
- **Layout Level Role Checks**: Every workspace (e.g., `/nurse/*`) has a root layout that verifies the session role before rendering. The Patient workspace uses an **`(authenticated)` route group** for shared dashboard features.
- **Password Hashing**: Done server-side using `bcryptjs` (salt: 10).

---

## 3. Database Schema

The following models are central to the application's core workflows.

### Patient Model
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `String` | Unique internal identifier (CUID). |
| `patientId` | `String?` | Unique human-readable ID (e.g., `HCS-XXXX-YY`). |
| `name` | `String` | Patient full name. |
| `email` | `String` | Unique patient email. |
| `password` | `String` | Hashed password. |
| `profileImageUrl`| `String?` | URL of patient's preferred avatar. |
| `gender/dob` | `String?/Date?` | Personal demographic information. |
| `medicalData` | `Json?` | Aggregated history of allergies, meds, and surgeries. |
| `lifestyle` | `Json?` | Environmental factors (smoking, diet, etc.). |

### RiskAssessment Model
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `String` | Unique identifier (CUID). |
| `name` | `String` | Patient full name. |
| `bucket` | `String` | Urgency level (URGENT, MEDIUM, etc.). |
| `status` | `Int` | Triage status (0=New, 1=Contacted, 2=Escalated). |

### PrescriptionRecord Model
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `String` | Unique identifier. |
| `pdfUrl` | `String` | Cloudinary URL of the generated PDF. |
| `audioUrl` | `String` | Cloudinary URL of audio instructions. |
| `tests` | `Json` | Recommended diagnostic tests/medications. |

---

## 4. Patient Lifecycle & Data Flow

### Patient Journey
1.  **Risk Assessment**: Onboarding phase (RiskAssessment model).
2.  **Oncology Consultation**: Identification phase (Doctor consultations).
3.  **Treatment Planning**: Execution phase (Prescriptions and history).
4.  **Continuous Care**: Maintenance phase (Medicines, reports, and AI-driven monitoring).
5.  **Health Tracking**: Reports-first workflow (Medical Calendar and Analysis).

### Data Integration
- **Dashboard Intelligence**: The system uses a specialized `/api/patient/dashboard` endpoint to aggregate cross-module data (Appointments, Prescriptions, RiskAssessments) into a minimal, "Action-First" summary. This follows a streaming architecture using Next.js Server Components and Suspense.
- **AI-Driven Workflows**:
    1. **OCR Extraction**: Extracts raw text from prescriptions and reports.
    2. **History Categorization**: Categorizes text into drugs, procedures, and surgeries for clinical review.
    3. **Timeline Analysis (Incremental)**: Aggregates all history and assessments. Uses a specialized caching layer (`ReportAnalysis` model) to avoid redundant API calls. If new reports or assessments are detected, Gemini performs an incremental update by merging new findings with cached insights.
    4. **Assessment-First Trigger**: Health Intelligence can trigger even with zero clinical reports if a Risk Assessment is present, performing analysis solely on the triage data.
    5. **Database Integration**: Stores structured clinical data and persistent AI-augmented insights for long-term tracking.

### Data Flow Diagram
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
