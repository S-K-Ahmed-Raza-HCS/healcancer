# Doctor Dashboard Component

The Doctor Dashboard serves as the central clinical workspace for reviewing triaged risk assessments and managing patient prescriptions.

## Workspace Overview
Located at `src/app/doctor/(protected)/dashboard/page.tsx`, the dashboard provides high-level professional details and integrated patient management queues.

## Key Sections

### 1. Professional Profile
Displays the doctor's qualifications, experience, and registration details from the `User` model.

### 2. Patient Queue (New)
The core feature for risk assessment management, integrated via the `RiskAssessmentList` component.
- **Filtering**:
    - **Escalated Cases**: High-priority patients flagged by nurses for immediate clinical review (Status 2).
    - **Contacted History**: Patients previously reached where a clinical report or prescription may still be pending (Status 1).
- **Actions**:
    - **Details**: View full assessment answers and clinical flags.
    - **Prescribe**: Navigates to the [Digital Prescription Builder](file:///c:/Users/hp/Desktop/Next%20Js/ahmed%20nextjs%20project/hospital/docs/components/digital-prescription-builder.md) workspace.
- **Workflow**: 
    1. Click "Prescribe".
    2. Drag cancer tests into the digital template.
    3. Record voice instructions.
    4. Save to finalize the clinical record.

### 3. Patient History
Legacy summary of medical records processed via AI/OCR.

## Integration Logic
The dashboard server component fetches all assessments with `status: { in: [1, 2] }` ensuring doctors only see patients who have already been pre-screened by the nursing staff.
