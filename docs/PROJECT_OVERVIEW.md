# Project Overview: Hospital (Heal Cancer) Project

Welcome to the Heal Cancer (Hospital) project. This document serves as the master guide for developers and maintainers, providing a high-level overview of the platform's purpose, technology stack, and contribution workflows.

---

## 1. Project Introduction

**Purpose**: A specialized health-tech platform focused on oncology. It bridges the gap between raw medical documentation and structured clinical data using AI (Gemini) and OCR (Google Vision). It provides dedicated interfaces for patients, doctors, nurses, and administrators to manage the cancer care journey.

**Target Users**:
- **Patients & Relatives**: Personal health tracking and AI-powered report analysis.
- **Oncologists**: Clinical patient review and digital prescription builder.
- **Nurses**: Patient risk assessment and triage management.
- **Administrators**: User management and educational content (blogs) moderation.

---

## 2. Tech Stack

- **Framework**: Next.js 15+ (App Router, React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4, Framer Motion, GSAP (State-of-the-art animations)
- **Database**: PostgreSQL (Neon Serverless) with Prisma ORM
- **Authentication**:
    - **Clerk**: Administrative management (Super Admin, Admins).
    - **Auth.js (NextAuth)**: Healthcare and patient roles with custom database logic.
- **AI/Services**: Google Cloud Vision (OCR), Google Gemini 2.0 Flash (Clinical Analysis), Cloudinary (Media Management).
- **State & Forms**: Zustand (State), React Hook Form + Zod (Validation).

---

## 3. Folder Structure & Core Files

### Key Directories
- `src/app`: App Router routes and API endpoints. Partitioned into `(site)`, `dashboard`, `patient`, `doctor`, `nurse`, and `lab`.
- `src/components`: UI components organized by feature (auth, blog, cancer, dashboard, ui).
- `src/actions`: Server Actions for form submissions and mutations.
- `src/lib`: Logic wrappers for third-party services (Gemini, Prisma, etc.).
- `src/types`: TypeScript interfaces and type definitions.

### Root Source Files
- `src/auth.ts`: Multi-model authentication initialization.
- `src/middleware.ts`: Clerk-based route protection.
- `src/auth.config.ts`: NextAuth strategy configuration.

---

## 4. Developer Onboarding & Knowledge Transfer

### Prerequisites
- Node.js v20+ and npm.
- Accounts for Clerk, Neon, Cloudinary, and Google Cloud Console.

### Contribution Workflow
1. **Branching**: Use descriptive names like `feature/abc` or `bugfix/xyz`.
2. **Development**: Run `npm run dev` to start the local server.
3. **Testing**: Verify changes locally and check server-side/client-side logs.
4. **PRs**: Provide clear descriptions and include screenshots for UI updates.

### Adding AI Features
- Update `prisma/schema.prisma` -> Add utility in `src/lib` -> Interface via API route or Server Action -> Integrate into UI.

---

## 5. Coding Conventions & Best Practices

- **Naming**: PascalCase for components, camelCase for functions/variables.
- **Forms**: Always use **Zod** with **React Hook Form**.
- **Styling**: Use Tailwind CSS 4 utility classes; prefer CSS variables for tokens.
- **State**: Use **Zustand** for global UI state; React `useState` for local component state.
- **Animations**: Use the `useFrameAnimation` hook (GSAP/Framer Motion) for consistent transitions.
- **Safety**: Ensure AI latency is managed with loading states (`AnalysisStatus.tsx`).
