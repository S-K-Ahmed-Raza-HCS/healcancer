# File-by-File Analysis: Hospital (Heal Cancer) Project

This document provides a comprehensive breakdown of every file in the `src` directory, explaining its purpose, logic, and interactions.

## Root Source Files
- `src/auth.config.ts`: Configuration for Auth.js, setting up the basic session and JWT strategy.
- `src/auth.ts`: Main Auth.js initialization. Handles multi-model authentication (Patient vs Doctor) using custom Credentials provider.
- `src/middleware.ts`: Clerk middleware that protects routes and skipped static assets/internals.

## Server Actions (`src/actions`)
- `src/actions/auth.ts`: Handles authentication-related server actions (e.g., login).
- `src/actions/register.ts`: Handles patient registration, password hashing (`bcrypt`), and Prisma creation.

## Application Routes (`src/app`)

### Public Site (`src/app/(site)`)
- `about/page.tsx`: About page describing the mission and team.
- `analyzed/page.tsx`: Displays analysis results for public or session-based reports.
- `blogs/page.tsx`: Lists all published blogs.
- `blogs/[slug]/page.tsx`: Dynamic route for viewing a specific blog post.
- `contact/page.tsx`: Contact form for inquiries.
- `for-individuals/page.tsx`: Marketing page targeting individual patients.
- `healthcare-providers/page.tsx`: Marketing page targeting doctors/hospitals.
- `layout.tsx`: Main layout for public pages, likely including Navbar and Footer.
- `page.tsx`: Landing page (Hero, Services, Testimonials).
- `services/page.tsx`: Overview of services offered.
- `sign-in/[[...sign-in]]/page.tsx`: Clerk sign-in page wrapper.
- `sign-up/[[...sign-up]]/page.tsx`: Clerk sign-up page wrapper.

### Detailed API Sub-routes (`src/app/api`)
- `ai/analyze-history/route.ts`: Core AI route; uses Gemini to analyze raw medical text into medical entities.
- `auth/[...nextauth]/route.ts`: NextAuth API handler.
- `api/patient/already-diagnosed`: Analyzes structured history for patients who already have a diagnosis.
- `api/patient/analyze`: Entry point for patient-triggered AI analysis of uploaded records.
- `api/patient/contact`: Handles the "Talk to Us" or "Contact Doctor" requests within the patient portal.
- `api/patient/history`: Fetches medical history entries specifically for the logged-in patient.
- `api/patient/upload-prescription`: Handles specialized uploads for drug prescriptions, separate from general reports.
- `api/doctor/change-password`: Force-update password logic for newly created doctor accounts.
- `api/doctor/treatment`: Handles the full lifecycle of a doctor's treatment plan (Create, Get, Update).
- `api/blogs/[id]/[action]`: Admin sub-routes for discrete actions like `approve`, `reject`, `feature`, and `submit`.
- `blogs/[id]/route.ts`: CRUD for a specific blog.
- `blogs/admin/route.ts`: Lists blogs for the admin dashboard.
- `blogs/pending/route.ts`: Lists blogs waiting for approval.
- `blogs/route.ts`: Public blog listing API.
- `dashboard/doctors/route.ts`: Management of doctor accounts.
- `ocr/route.ts`: Connects to Google Cloud Vision for text extraction.
- `api/risk-men` & `api/risk-women`: These use separate logic buckets to calculate risk scores based on gender-specific question sets.
- `upload/image/route.ts`: Direct upload endpoint for Cloudinary.
- `user/me/route.ts`: Returns current session user info.
- `users/route.ts`: Managed user listing for admins.

### Portals
- `dashboard/layout.tsx` & `page.tsx`: Layout and main view for the admin dashboard.
- `doctor/layout.tsx` & `(protected)/page.tsx`: Protected doctor workspace.
- `patient/registration/page.tsx`: Multi-step patient onboarding.
- `risk-check/page.tsx` & `questions/page.tsx`: Funnel for cancer risk assessment.

## Components (`src/components`)

### Auth Components
- `AuthLayout.tsx`: Shared layout for patient/doctor login pages.
- `PatientLoginForm.tsx` & `PatientSignupForm.tsx`: Handled via NextAuth and Server Actions.

### Blog Components
- `BlogAuthorFooter.tsx`: Author bio shown at the end of blog posts.
- `BlogContentDisplay.tsx`: Renders Tiptap-generated JSON content.
- `FeaturedBlogSection.tsx`: Highlighted blogs on the landing page.

### Medical/Cancer Components
- `AnalysisStatus.tsx`: Interactive progress UI for AI analysis.
- `PatientHistoryForm.tsx`: Sophisticated form for entering medical history and uploading files.

### Dashboard Components
- `DashboardShell.tsx`: Wrapper for admin pages.
- `Sidebar.tsx`: Navigation for the admin dashboard.

### UI Components (Shadcn/Custom)
- `button.tsx`, `card.tsx`, `input.tsx`, etc.: Atomic UI elements in `src/components/ui`.
- `RichTextEditor.tsx`: Tiptap wrapper for blog creation.
- `Navbar.tsx`: Responsive navigation with Clerk/NextAuth awareness.

## Libraries & Hooks (`src/lib` & `src/hooks`)
- `src/lib/gemini.ts`: Integration with Google Generative AI.
- `src/lib/ocr.ts`: Integration with Google Cloud Vision.
- `src/lib/prisma.ts`: Prisma Client setup with serverless adapter.
- `src/lib/cloudinary.ts`: (Inferred) Asset management.
- `src/hooks/useFrameAnimation.ts`: GSAP/Framer Motion wrapper for page transitions.

## Types (`src/types`)
- Custom interfaces for Patient, Doctor, History, and Blog models.
