# Changelog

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
