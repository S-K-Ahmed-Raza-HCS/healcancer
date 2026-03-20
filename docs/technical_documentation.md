# Technical Documentation: Hospital (Heal Cancer) Project

## Project Overview
**Name**: Hospital (Heal Cancer)
**Purpose**: A comprehensive medical platform designed to assist cancer patients and healthcare providers. It features AI-powered medical document analysis, risk assessment tools, specialized portals for patients and doctors, and a blog system for educational content.
**Target Users**: Cancer patients, relatives, oncologists, healthcare administrators.
**Business Use Case**: Streamlining medical record analysis, improving diagnostic accuracy through AI, and providing a platform for patient-doctor interaction.

## Tech Stack Analysis
- **Core Framework**: Next.js 15+ (App Router, React 19)
- **Programming Language**: TypeScript
- **Styling**: Tailwind CSS 4, Framer Motion, GSAP (State-of-the-art animations)
- **Database**: PostgreSQL (Hosted on Neon Serverless)
- **ORM**: Prisma
- **Authentication**:
    - **Clerk**: Administrative access (Super Admin, Admins).
    - **Auth.js (NextAuth)**: User-side access (Patients, Doctors, Nurses, Lab Owners).
- **AI/ML**: Google Cloud Vision API (OCR), Google Gemini 2.0 Flash (Clinical Analysis).
- **Cloud Services**: Cloudinary (Image/Asset management).
- **State Management**: Zustand (Client-side state).
- **Form Management**: React Hook Form + Zod (Validation).
- **Editor**: Tiptap Rich Text Editor.

## Project Folder Structure
- `src/app`: App Router routes, layouts, and API endpoints.
    - `(site)`: Public pages (Landing, About, Services).
    - `dashboard`: Admin-level management.
    - `patient`: Patient workspace.
    - `doctor`: Doctor workspace.
    - `risk-check`: Risk assessment funnel.
    - `api`: Backend endpoints.
- `src/components`: UI components organized by feature (auth, blog, cancer, dashboard, ocr, patient, ui).
- `src/actions`: Server Actions for form submissions and mutations.
- `src/lib`: Logic wrappers and utility functions (Prisma, Gemini, OCR, etc.).
- `src/hooks`: Custom React hooks (e.g., `useFrameAnimation`).
- `src/types`: TypeScript definitions.
- `prisma`: Database schema and migration files.
- `public`: Static assets (fonts, images).

## Next.js Architecture
- **App Router**: Utilizes the modern Next.js 15 App Router.
- **Server Components**: Used for data fetching and rendering layouts to optimize SEO and performance.
- **Client Components**: Used for interactive forms, animations, and real-time state updates.
- **Layout Hierarchy**: Nested layouts are used for Dashboard, Patient, and Doctor portals to maintain consistent navigation.
- **Dynamic Routes**: Used for blogs `[slug]` and dashboard items `[id]`.
- **Middleware**: `clerkMiddleware` handles authorization and route protection for administrative sections.

## Component Architecture
- **Reusable Components**: Located in `src/components/ui` (shadcn-based).
- **Feature-Specific Components**: Encapsulate logic for OCR, Patient history, and Blog management.
- **State Management**: Zustand stores are used for UI state and potentially session-wide data.
- **Props Flow**: Strict TypeScript typing ensures safe prop passing from parent layouts to child components.

## Database Layer
- **Technology**: PostgreSQL (Neon).
- **ORM**: Prisma provides type-safe queries.
- **Models**:
    - `User`: Unified medical role model. Supports role-based access for `ADMIN`, `DOCTOR`, `NURSE`, `LAB_OWNER`.
    - `Patient`: Stores user credentials and profile. includes unique human-readable `patientId` (Format: `HCS-XXXX-YY`).
    - `PatientHistory`: Central hub for uploaded medical docs and OCR results.
    - `Blog`: Content management for the platform.
    - `TreatmentPlan`: Connects Doctors to Patient History.
    - `RiskAssessment`: Stores assessment results for screening.

## Authentication and Authorization
- **Dual Flow**: 
    - **Admin flow**: Sign-in via Clerk. Role-based access (Superadmin vs Admin).
    - **Patient/Doctor flow**: Sign-in via NextAuth Credentials provider.
- **Role-Based Access Control (RBAC)**: Managed through session data in both Clerk and NextAuth. Protected routes are enforced via Middleware and Layout-level checks.

## Environment Configuration
Key environment variables include:
- `DATABASE_URL`: Neon PostgreSQL connection string.
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` & `CLERK_SECRET_KEY`: Clerk credentials.
- `NEXTAUTH_SECRET`: Secret for session encryption.
- `GEMINI_API_KEY`: API key for Google Generative AI.
- `GOOGLE_CLIENT_EMAIL` & `GOOGLE_PRIVATE_KEY`: Credentials for Google Cloud Vision OCR.
- `CLOUDINARY_CLOUD_NAME`, `API_KEY`, `API_SECRET`: Cloudinary integration.

## Performance Analysis
- **SSR/ISR**: Next.js Server Side Rendering for blogs and public pages.
- **Caching**: AI analysis results are cached in the database (`PatientHistoryDetails`) to avoid redundant API calls.
- **Lazy Loading**: Use of `next/image` for optimized image loading.
- **GSAP/Framer Motion**: Hardware-accelerated animations ensure a smooth 60fps experience.

## Security Practices
- **Input Validation**: Zod schemas are used across all forms and API routes.
- **Auth Separation**: Separating Admin auth from User auth reduces the attack surface for management tools.
- **Secrets Management**: Environment variables are strictly used for all sensitive keys.
- **Middleware Protection**: Unauthenticated users are redirected from protected /dashboard, /patient, and /doctor routes.
