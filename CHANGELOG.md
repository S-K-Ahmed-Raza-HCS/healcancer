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

## [2.1.0] - 2026-03-22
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
