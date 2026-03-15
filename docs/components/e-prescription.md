# E-Prescription System

The E-Prescription system allows doctors to provide structured, verifiable medication plans to patients based on their risk assessment results.

## Model: `EPrescription`
Stores clinical outcomes and medication instructions.

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `String` | Primary key. |
| `riskAssessmentId` | `String` | Linked pre-screening event. |
| `doctorId` | `String` | Reference to the prescribing `User`. |
| `diagnosis` | `String` | The clinical finding. |
| `medications` | `Json` | Array of structured medication records. |
| `followUpDate` | `DateTime?` | Optional next checkup timestamp. |

## Components

### 1. `EPrescriptionModal`
The primary interface for creating prescriptions. It features:
- Real-time validation of diagnosis length.
- Dynamic medication list management (Add/Remove).
- Date picker for follow-up reminders.

### 2. `MedicationInputField`
A sub-component that standardizes the input for each drug:
- **Name**: Generic or brand name.
- **Dosage**: Quantity (e.g., 500mg).
- **Frequency**: Schedule (e.g., Twice daily).
- **Duration**: Total course (e.g., 7 days).

## Data Integration
Prescriptions are stored in the `EPrescription` table and can be queried along with the `RiskAssessment` to provide a complete audit trail of the patient's clinical journey.
