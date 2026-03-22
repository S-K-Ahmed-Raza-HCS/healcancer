# Components Guide: Hospital (Heal Cancer) Project

This document provides a detailed guide to the key UI components and dashboards within the Hospital project.

## 1. Patient Dashboard (Action-Driven UI)

The Patient Dashboard follows a minimal, "Action-First" design philosophy to reduce anxiety and provide immediate clarity.

### Patient Summary Card (`PatientSummaryCard.tsx`)
- **Location**: `src/components/patient/dashboard/PatientSummaryCard.tsx`
- **Features**: Displays patient identity (Name, ID, Photo), location, and a calming reassurance message.

### Primary Actions Grid (`PrimaryActionsGrid.tsx`)
- **Location**: `src/components/patient/dashboard/PrimaryActionsGrid.tsx`
- **Features**: A 4-card grid for main interactions:
    - **Treatment Journey**: Links to `/patient/journey`.
    - **Medicines**: Links to `/patient/medicines`.
    - **Cost Navigator**: Links to `/patient/costs`.
    - **Support & Help**: Links to `/patient/support`.

### Insights Strip (`InsightsStrip.tsx`)
- **Location**: `src/components/patient/dashboard/InsightsStrip.tsx`
- **Features**: A horizontal strip for critical alerts (Next Appointment, Medicine Refills, Urgent Alerts). Only displays up to 2 items if data is present.

### Dashboard Skeleton (`DashboardSkeleton.tsx`)
- **Location**: `src/components/patient/dashboard/DashboardSkeleton.tsx`
- **Features**: Provides a smooth loading state for the streaming dashboard content.

---

## 2. Doctor Dashboard

The central clinical workspace for reviewing triaged assessments and managing prescriptions.

### Workspace Overview
- **Location**: `src/app/doctor/(protected)/dashboard/page.tsx`
- **Professional Profile**: Displays doctor qualifications and registration details.
- **Patient Queue**: Managed via `RiskAssessmentList`. Filters include:
    - **Escalated Cases**: High-priority patients flagged by nurses (Status 2).
    - **Contacted History**: Patients previously reached where reports/prescriptions are pending (Status 1).

---

## 3. Nurse Dashboard

The central triage hub for managing risk assessment submissions.

### UI Structure
- **Location**: `src/app/nurse/dashboard/page.tsx`
- **Active Queue**: Patients with `status === 0` (New submissions).
- **Contacted History**: Patients with `status === 1` (Audit trail).
- **Escalated Actions**: Patients with `status === 2` (Immediate doctor intervention).

### Key Interactions
- **Triage**: "Mark Contacted" (status 1) or "Escalate" (status 2).
- **Communication**: Integrated `tel:` and `mailto:` protocols for rapid patient contact.

---

## 4. Digital Prescription & E-Prescription System

### Digital Cancer Prescription Builder
- **Features**: Drag-and-drop test library (Imaging, Blood, Biopsy, Genetic), A4 Clinical Template mimicking hospital letterheads, and Audio Instructions (up to 1 min).
- **Components**: `PrescriptionBuilderClient.tsx`, `DigitalPrescriptionPaper.tsx`, `DragDropTestBoard.tsx`, `AudioRecorder.tsx`.

### E-Prescription System
- **Model**: `EPrescription` (diagnosis, structured medications JSON, follow-up date).
- **Components**: `EPrescriptionModal` (creation interface) and `MedicationInputField` (standardized drug inputs).

---

## 5. Prescription PDF System

Automates the creation, archival, and distribution of oncology prescriptions.

### Workflow
1. **Generation**: Captures builder state via `generatePrescription` action.
2. **Conversion**: Uses **Puppeteer** to render HTML to A4 PDF buffer.
3. **Storage**: Uploads PDF and Audio to Cloudinary (`prescriptions/pdf` and `prescriptions/audio`).
4. **Archiving**: Stores URLs and clinical metadata in `PrescriptionRecord`.

---

## 6. Authentication Components

### Patient Login Form (`PatientLoginForm.tsx`)
- **Location**: `src/components/auth/PatientLoginForm.tsx`
- **Features**: Zod validation for `patientId` and `password`, integration with `next-auth`, and redirection to `/patient/dashboard`.

---

## 7. Medical Reports & AI Intelligence (Enhanced)

A persistent dashboard experience with optimized health insights.

### Reports Dashboard Layout
- **Structure**: Shared authenticated shell via `src/app/patient/(authenticated)/layout.tsx`.
- **Sticky Header**: Fixed title bar with quick actions (Upload/Export) and consistent backdrop-blur styling.
- **Sectioning**: Card-based interface with shadow borders and rounded corners across Dashboard, Profile, and Reports.

### Medical Calendar (`MedicalCalendar.tsx`)
- **Location**: `src/components/patient/reports/MedicalCalendar.tsx`
- **Features**: Interactive monthly timeline. Self-fetches data from the unified reports API and provides skeleton loading states.

### Report Analysis (`ReportAnalysis.tsx`)
- **Location**: `src/components/patient/reports/ReportAnalysis.tsx`
- **Tabs**:
    - **Overview**: AI-generated health summary and key concerns.
    - **Trends**: Health stability chart (Recharts) and highest stability markers.
    - **Improvements**: Tracked clinical improvements and positive outlooks.
- **Optimization**: Displays a `CloudCheck` indicator when using cached data (`isCached: true`).

---

## 8. Profile & Completion
### Profile Form (`ProfileForm.tsx`)
- **Location**: `src/components/patient/profile/ProfileForm.tsx`
- **Features**: Multi-tab form (Basic, Medical, Lifestyle, etc.) with manual save.
- **Dynamic Completion**: Features a real-time progress bar tracking 22 profile fields. Uses `form.watch()` for instant feedback.
