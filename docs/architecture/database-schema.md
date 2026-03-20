# Database Schema: RiskAssessment

The `RiskAssessment` model is central to the pre-screening workflow.

## RiskAssessment Model

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(cuid())` | Unique identifier. |
| `name` | `String` | | Patient full name. |
| `age` | `Int` | | Patient age. |
| `phone` | `String` | | Contact number. |
| `email` | `String?` | | Email address (optional). |
| `bucket` | `String` | | Urgency level (URGENT, MEDIUM, etc.). |
| `status` | `Int` | `@default(0)` | Triage status (0=New, 1=Contacted, 2=Escalated). |
| `createdAt` | `DateTime` | `@default(now())` | Submission timestamp. |
| `updatedAt` | `DateTime` | `@updatedAt` | Last modification timestamp. |

## PrescriptionRecord Model

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(cuid())` | Unique identifier. |
| `riskAssessmentId`| `String` | | Linked assessment. |
| `doctorId` | `String` | | Prescribing doctor ID. |
| `pdfUrl` | `String` | | Cloudinary URL of the generated PDF. |
| `audioUrl` | `String` | | Cloudinary URL of the doctor's audio instructions. |
| `tests` | `Json` | | Recommended diagnostic tests. |
| `notes` | `String?` | | Clinical notes. |
| `createdAt` | `DateTime` | `@default(now())` | Creation date. |


## Patient Model

| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `id` | `String` | `@id @default(cuid())` | Unique internal identifier. |
| `patientId` | `String?` | `@unique` | Human-readable ID (Format: `HCS-XXXX-YY`). |
| `name` | `String` | | Patient full name. |
| `email` | `String` | `@unique` | Patient email. |
| `phone` | `String?` | | Patient phone number. |
| `password` | `String` | | Hashed password for authentication. |
| `relation` | `String?` | | Relationship to the patient (patient/relative). |
| `createdAt` | `DateTime` | `@default(now())` | Registration timestamp. |
| `updatedAt` | `DateTime` | `@updatedAt` | Last modification timestamp. |

## Role Enum
The `Role` enum defines all user types in the system:
```prisma
enum Role {
  SUPERADMIN
  ADMIN
  DOCTOR
  NURSE
  LAB_OWNER
  PATIENT
  PENDING
}
```
