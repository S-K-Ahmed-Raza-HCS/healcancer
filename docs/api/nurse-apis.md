# Nurse Risk Assessment APIs

These endpoints provide the data layer for the Nurse Dashboard's triage and history tracking features.

## 1. Fetch Risk Assessments
Retrieves all submissions categorized by their contact status.

- **Endpoint**: `/api/nurse/risk-assessments`
- **Method**: `GET`
- **Auth Required**: `NURSE`
- **Behavior**: Returns risk assessments sorted by urgency (URGENT -> DANGEROUS -> MEDIUM -> LOW).

### Response Structure
```json
[
  {
    "id": "cuid",
    "name": "Patient Name",
    "bucket": "URGENT",
    "status": 0,
    "createdAt": "ISO-TIMESTAMP"
  }
]
```

## 2. Update Risk Status
Updates the contact or escalation status of a specific assessment.

- **Endpoint**: `/api/nurse/update-risk-status`
- **Method**: `PATCH`
- **Auth Required**: `NURSE`
- **Payload**:
  ```json
  {
    "riskId": "string",
    "status": "number"
  }
  ```

### Status Values
- `0`: **Not Contacted** (Default)
- `1`: **Contacted** (Moves to History)
- `2`: **Escalated** (Flagged for Doctor)

## Server Actions
For improved performance and real-time UI updates, the system also utilizes Server Actions:
- **`updateRiskAssessmentStatus(id, status)`**: Directly updates the database and triggers `revalidatePath("/nurse/dashboard")`.
