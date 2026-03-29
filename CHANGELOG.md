# Changelog

## [2.2.0] - 2026-03-22
### Added
- **Layout Consolidation**: Moved dashboard, profile, and reports to an `(authenticated)` route group to eliminate redundant Sidebars/Topbars.
- **Dynamic Profile Progress**: Real-time completion percentage tracking for 22 profile fields in `ProfileForm.tsx`.
- **Assessment-First AI Trigger**: Health intelligence now activates even if only a Risk Assessment is present (zero clinical reports case).
- **Stabilized AI Trends**: Enforced ISO 8601 date formatting in Gemini output to ensure stable chart rendering.
- **Fallback Intelligence**: Added robust error handling and fallback states for failed AI generations.

### Fixed
- **Build Restoration**: Corrected invalid `NextResponse` import in `reports/route.ts`.
- **Prisma Type Safety**: Resolved JSON type mismatch in `reports-with-analysis/route.ts` for production build stability.
- **UI UX**: Fixed excessive left/top wide spacing on Dashboard and Profile pages.

## [3.0.0] - 2026-03-29
### Added
- **E-Commerce Pharmacy Module**: Complete medicines shopping experience
  - Public pharmacy portal at `/medicines` with category browsing, product search with debounced lookup, and health checkup packages
  - Category listing pages (`/medicines/[category]`) with product grids and breadcrumb navigation
  - Detailed product pages (`/medicines/[category]/[id]`) featuring image galleries, product specifications, dosage information, safety warnings, ingredients, ratings, and sticky purchase cards
  - Shopping cart system at `/cart` with persistent Zustand state, quantity management (max 5), coupon section, address card, and checkout summary
  - 11 new health category images (diabetes, heart care, stomach care, liver care, bone/joint, kidney, derma, respiratory, eye) plus protein powder product images
  - 15 new medicine components: `MedicineCard`, `ProductCard`, `MedicineSearchBar`, `HealthCategoryCard`, `BrandCard`, `ProductDetails`, `ProductInfo`, `PurchaseCard`, `ImageGallery`, `IngredientCard`, `RatingsSection`, `MedicineSidebarExtras`, `ScrollableSection`, `CartButton`, `ProfileDropdown`
  - 6 new cart components: `CartContainer`, `CartItemCard`, `CheckoutCard`, `CouponSection`, `UpsellCard`, `AddressCard`
  - Mock product data for fitness/health supplements to showcase Phase 1 of e-commerce

- **Enhanced Patient Journey Timeline**: Interactive 6-stage treatment progress tracker
  - Visual progress indicator with animated stages: Assessment → Consultation → Treatment → Reports → Monitoring → Recovery
  - Interactive monthly calendar (`JourneyCalendar`) with color-coded event markers (report/medicine/consultation/test/assessment)
  - Recharts-powered health score trends graph (`ProgressGraph`) with time-based filtering
  - Chronological event timeline (`TreatmentTimeline`) with staggered animations and health score badges
  - New `JourneyDashboardClient` component managing filter state and lazy-loading heavy charts
  - Enhanced `/api/patient/journey` endpoint implementing 6-stage milestone calculation algorithm using data from PatientHistory, RiskAssessment, PrescriptionRecord, and ReportAnalysis
  - Support for dynamic time filters (24h, 7d, 30d, 3mo, 6mo, 1yr) and date-specific filtering from calendar

- **Enhanced Authentication & Patient Onboarding**:
  - Patient self-registration at `/patient/register` with auto-generated unique Patient ID in format `HCS-XXXX-YY` (4 random digits + 2 random digits)
  - New `PatientRegisterForm` component with validation (Zod), copy-to-clipboard functionality, and success animation
  - Patient ID recovery at `/patient/forgot-id` via email or phone using `ForgotPatientIdForm`
  - Recovery endpoint `/api/patient/recover-id` with masked ID display for security
  - Post-login cart merge workflow (`PostLoginHandler`) preserving pending cart items across authentication via sessionStorage
  - New Zod validation schemas in `src/lib/validations/patientAuth.ts` for login, registration, and ID recovery

- **State Management & Utilities**:
  - Zustand cart store (`src/store/cartStore.ts`) with localStorage persistence (key: `heal-cancer-cart`)
  - Journey event and milestone schemas (`src/lib/schemas/journey.ts`) for type-safe data structures
  - `useFrameAnimation` hook (`src/hooks/useFrameAnimation.ts`) for frame-by-frame sprite animations with preloading and RAF-based timing

- **Component Library Expansion**:
  - Total of 30+ new components across medicine (15), cart (6), journey (6), and authentication (3) domains
  - All components follow existing design system (Tailwind, shadcn/ui patterns, Framer Motion animations)
  - Responsive designs with mobile-first approach and desktop enhancements (sticky elements, hover states)

### Changed
- **Patient Registration**: Migrated from server action to dedicated API route `/api/patient/registration` for better separation of concerns
- **Journey Page Architecture**: Refactored to use server-side data fetching in page component with client-side `JourneyDashboardClient` managing interactive state
- **Authentication Flow**: Unified patient auth with NextAuth, now supports login by Patient ID or email (existing `auth.ts` logic enhanced)
- **Navigation**: Added medicines portal link to patient sidebar and main site navigation

### Fixed
- None (new feature release)

All notable changes to the Heal Cancer project will be documented in this file.
### Added
- **AI Analysis Caching**: Specialized `ReportAnalysis` model for storing Gemini results to reduce API costs.
- **Incremental Analysis**: Smart logic to only analyze new reports and merge findings with existing history.
- **Unified Dashboard Layout**: Integrated Reports page with persistent Sidebar and Topbar navigation.
- **Enhanced Reports UI**: Card-based interface, sticky headers, and tabbed visualizations (Overview, Trends, Improvements).
- **Streaming & Skeletons**: Improved loading experience with dedicated skeleton states for AI sections.
- **Status Indicators**: New `CloudCheck` indicator for identifying cached medical insights.

## [2.0.0] - 2026-03-22
### Added
- **Patient Reports Page**: New feature-rich reports experience at `/patient/reports`.
- **Medical Calendar**: Interactive visual timeline tracking reports, assessments, and critical alerts.
- **AI Health Intelligence**: Gemini 2.0 Flash-powered analysis providing explanations, risk assessments, and next steps.
- **Health Stability Trends**: Visualized health score trajectory using Recharts.
- **Recent Reports Preview**: Quick access to the latest medical documents.
- **Enhanced Documentation**: Updated API references, component guides, and architectural workflows for AI-driven health tracking.

## [1.9.0] - 2026-03-22
### Changed
- **Minimal Patient Dashboard**: Redesigned the main dashboard (`/patient/dashboard`) with an action-driven, "Less is More" UI.
- **Dashboard Summary API**: Implemented a dedicated `/api/patient/dashboard` endpoint for consolidated summary data.
- **Streaming UI**: Integrated `Suspense` and server components for high-performance dashboard streaming.
- **New Components**: Introduced `PatientSummaryCard`, `PrimaryActionsGrid`, and `InsightsStrip` for improved clarity and calming UX.
- **Performance**: Reduced dashboard complexity, removed heavy analytics from the main view, and added skeleton loading states.

## [1.8.0] - 2026-03-22
### Added
- **Patient Profile Page**: Complete profile management system at `/patient/profile`.
- **Extended Medical Records**: Added fields for blood group, allergies, existing conditions, medications, surgeries, and family history.
- **Lifestyle Insights**: Track smoking status, alcohol consumption, diet, and physical activity.
- **Dynamic Address Management**: New address fields for better local health service integration.
- **Avatar System**: Integrated Cloudinary-backed custom image upload and a pre-built avatar gallery.
- **Emergency Contact**: Dedicated section for emergency information.
- **Progress Tracking**: Added profile completeness visualization.
- **Dashboard Priority**: Added "Dashboard" as the primary sidebar item and the default landing page.
- **Authentication Improvements**: Consolidated patient layouts, unified session handling, and updated all redirects to point to `/patient/dashboard`.

## [1.7.0] - 2026-03-22
### Changed
- **Patient Sidebar Update**: Reconfigured sidebar menu to align with new design (6 items).
- **Reports-First Entry**: "Reports" is now the primary entry point for patients.
- **Removed Deprecated Menus**: Removed Dashboard, My Journey, Medicines, and Costs from sidebar.
- **Authentication Redirects**: Updated post-login and authorized redirects to land patients on `/patient/reports`.
- **Navigation Docs**: Created new documentation for Sidebar component and Patient Navigation architecture.

## [1.6.0] - 2026-03-20
### Added
- **Secure Patient Authentication**: Implemented login flow using `patientId` and `password`.
- **Database Safety**: Reverted `hashedPassword` back to `password` to prevent data loss.
- **Today Dashboard Panel**: Introduced a high-priority "Home / Today" intelligence layer for actionable insights.
- **Actionable Insights**: Added logic for next appointments, medicine refills, and test due dates.
- **Priority Alerts**: Implemented color-coded (Red/Orange) urgent alerts and reminders for patient safety.
- **Aggregated Intelligence**: Developed data aggregation layer from prescriptions, assessments, and medical history.
- **Documentation**: Comprehensive updates for the new intelligence layer and dashboard components.

## [1.5.0] - 2026-03-20
### Added
- **Human-Readable Patient ID**: Introduced `patientId` field to the `Patient` model with a custom format (`HCS-XXXX-YY`).
- **Automated ID Generation**: Dedicated utility for generating sequential patient IDs during registration.
- **Data Backfill Migration**: Script for retroactively assigning IDs to existing patient records.
- **Doctor Dashboard Visibility**: Patient ID is now displayed in the medical records table for easier identification.
- **System-Wide Type Safety**: Propagated `patientId` through NextAuth sessions and TypeScript definitions.

## [1.4.0] - 2026-03-15
### Added
- **Prescription PDF Generation**: Server-side conversion of digital prescriptions to formal A4 PDF documents using Puppeteer.
- **Audio Storage Integration**: Doctors can now record voice instructions which are automatically uploaded to Cloudinary.
- **Unified Prescription Archiving**: High-performance storage of clinical archives in the new `PrescriptionRecord` model.
- **Clinical REST API**: Endpoint at `/api/doctor/prescription` for external clinical ingestion.
- **Success Workspace**: New UI state for viewing generated PDFs and playing back recorded instructions.

All notable changes to the Heal Cancer project will be documented in this file.

## [v1.3.0] - 2026-03-15

### Added
- **Digital Prescription Builder**: Sophisticated full-page clinical workspace with drag-and-drop cancer tests.
- **A4 Medical Template**: Realistic hospital prescription design with integrated patient risk factors.
- **Doctor Voice Instructions**: Integrated audio recorder for capturing clinical verbal guidance.
- **Unified Prescription Model**: Migrated to a robust database structure supporting both medications and diagnostic tests.
- **Clinical Workflow Triage**: Seamless transition from nurse triage to doctor clinical prescribing.

---

## [v1.2.0] - 2026-03-15

### Fixed
- **Login Redirection**: Resolved an infinite loading hang in the staff portal by switching to high-reliability `window.location.href` navigation.
- **RBAC Redirection**: Doctors are no longer prematurely redirected to the change-password page before authentication is complete.

### Changed
- **Staff Portal URL**: Renamed the login endpoint from `/doctor/login` to `/staff/login` for better role inclusivity.

---

## [v1.1.0] - Prior to 2026-03-15
- Initial blog implementation.
- Basic patient history analysis using Gemini AI.
- OCR integration for medical record processing.
