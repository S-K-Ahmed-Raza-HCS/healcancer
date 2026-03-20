# Architecture: Patient Lifecycle & Data Flow

This document describes the data flow and lifecycle of the patient journey within the dashboard.

## Patient Journey Lifecycle

1.  **Risk Assessment**: Onboarding phase (RiskAssessment model).
2.  **Oncology Consultation**: Identification phase (Doctor consultations).
3.  **Treatment Planning**: Execution phase (Prescriptions and history).
4.  **Continuous Care**: Maintenance phase (Medicines and reports).

## Data Flow between Modules

- **Dashboard Cards**:
    - `Next Step` <- Derived from `RiskAssessment.status` + `Prescription.notes`.
    - `Next Cost` <- Sum of `Prescription.estimatedCosts`.
    - `Next Medicine` <- `Prescription.tests` (medications).

- **My Journey**:
    - aggregates `PatientHistory`, `Prescription`, and `RiskAssessment` into a unified timeline.

- **Reports**:
    - Direct integration with `Google Cloud Vision API` for OCR and history management (`PatientHistoryDetails`).

## Daily Patient Intelligence Layer
The `TodayDashboardPanel` acts as an intelligence layer that aggregates data from:
- `Prisma` (RiskAssessment, PatientHistory, TreatmentPlan, PrescriptionRecord).
- `Business Logic`: Calculating medication refill dates and test urgency.
- `Priority Sorting`: Highlighting critical alerts and high-priority appointments.
