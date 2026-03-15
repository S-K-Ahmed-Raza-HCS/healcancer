# Architecture Overview: Hospital (Heal Cancer) Project

This document provides a high-level overview of the architectural patterns, technology stack, and system design of the Hospital project.

## System Architecture

The project is built using the **Next.js 15+ (App Router)** framework, following a modern full-stack architecture. It leverages Server Components for performance and Client Components for interactivity.

```mermaid
graph TD
    subgraph Frontend
        LB[Landing Page / Site]
        PA[Patient Workspace]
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

## Core Technologies

- **Framework**: Next.js 15 (React 19)
- **Styling**: Tailwind CSS 4, Framer Motion, GSAP
- **Database**: PostgreSQL (Neon Serverless)
- **ORM**: Prisma
- **Authentication**:
  - **Clerk**: Handles Super Admin and Admin sessions.
  - **Auth.js (NextAuth)**: Handles Patient, Doctor, Nurse, and Lab Owner sessions with custom database logic (Argon2 for staff, Bcrypt for Patients).
- **AI/OCR**: Google Cloud Vision (OCR), Google Gemini (Medical Record Categorization)
- **Storage**: Cloudinary (Image uploads)
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod

## Key Architectural Patterns

### 1. Hybrid Authentication
The project uses a dual-auth strategy:
- **Clerk** is used for the management side (Admins/Super Admins).
- **NextAuth** is used for the user side (Patients/Doctors), allowing for more control over the custom database schema while keeping the admin side separate and secure.

### 2. Specialized Data Separation
- **src/app/(site)**: Public-facing content managed via a blog system.
- **src/app/patient**: Private patient portal for history submission and tracking.
- **src/app/doctor**: Private doctor portal for reviewing patient history and creating treatment plans.
- **src/app/nurse**: Private nurse portal for pre-screening and vital recording.
- **src/app/lab**: Private lab portal for report management and result uploads.
- **src/app/dashboard**: Administrative portal for managing users (including medical staff), and content.

### 3. AI-Driven Workflows
The application automates medical document analysis:
1. **OCR**: Extracts raw text from prescriptions/reports.
2. **Gemini AI**: Categorizes raw text into drugs, procedures, and surgeries.
3. **Database**: Stores structured data for doctor review.

### 4. Animation & UX
- Utilizes **GSAP** and **Framer Motion** for premium, smooth UI transitions.
- A custom `useFrameAnimation` hook provides a unified way to handle animations.

## Data Flow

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
