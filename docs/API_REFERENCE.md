# API Reference: Hospital (Heal Cancer) Project

This document provides a comprehensive overview of the available API routes, server actions, and data structures within the Hospital project.

## 1. Authentication APIs

### Clerk Authentication (Admin/Super Admin)
- **Endpoint**: `/api/auth/*` (Managed by Clerk)
- **Description**: Handles sign-in, sign-up, and session management for Admins and Super Admins.
- **Middleware**: `src/middleware.ts` uses `clerkMiddleware()`.

### NextAuth (Patient/Doctor)
- **Endpoint**: `/api/auth/*` (Managed by Auth.js)
- **Mechanism**: Credentials Provider
- **Payload**:
  ```json
  {
    "patientId": "HCS-0001-01",
    "password": "your-password"
  }
  ```
- **Authentication Logic**:
  1. System queries `Patient` (or `Doctor`) table by ID or email.
  2. Verifies password using `bcrypt.compare`.
  3. Returns session with internal ID, human-readable ID, email, and role (`PATIENT` or `DOCTOR`).
- **Security**: CSRF protection enabled; passwords never returned in sessions.

---

## 2. Patient APIs

### Registration & History
- **Registration**: `POST /api/patient/registration`
  - Registers a new patient account.
  - **Payload** (validated by `patientRegisterSchema`):
    ```json
    {
      "fullName": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "password": "secure123"
    }
    ```
  - **Response**: `{ message, patientId }` with HTTP 201
  - Generates unique `patientId` in format `HCS-XXXX-YY` (e.g., `HCS-1234-25`).
  - Hashes password with bcrypt (12 rounds) and prevents duplicate emails.
- **ID Recovery**: `POST /api/patient/recover-id`
  - Allows patients to recover their forgotten Patient ID via email or phone number.
  - **Payload** (validated by `forgotPatientIdSchema`):
    ```json
    {
      "emailOrPhone": "john@example.com"
    }
    ```
  - **Response**:
    ```json
    {
      "message": "Your Patient ID has been sent to your email/phone",
      "maskedId": "HCS-1***-25",
      "fullId": "HCS-1234-25"
    }
    ```
  - Note: In production, the full ID should be sent via email/SMS; currently returned for demo.
- **History Retrieval**: `GET /api/patient/history`
  - Fetches history for the logged-in patient.
- **Profile Management**: `GET /api/patient/profile` & `POST /api/patient/profile`
  - Fetches or updates extended medical, personal, and lifestyle data for the patient.
  - **Progress Tracking**: Client-side dynamic completion calculation based on 22 data points.
- **Medical Reports (Optimized)**: `GET /api/patient/reports-with-analysis`
  - Fetches consolidated clinical events and triggers incremental Gemini AI analysis.
  - **Returns**: `{ reports, events, analysis, isCached }`.
  - **AI Trigger Logic**: Activates if no cache exists OR new reports/assessments are detected. Supports **Assessment-First** analysis for new patients.
  - **Caching**: Uses `ReportAnalysis` model to store results and avoid redundant API calls.
  - **Data Standards**: Enforces ISO 8601 date formatting for stability trends.

### Dashboard Integration
- **Dashboard Summary**: `GET /api/patient/dashboard`
  - **Returns**: `{ name, patientId, profileImage, location, phone, nextAppointment, nextMedicine, urgentAlert }`.
  - **Use Case**: Powers the minimal, action-driven patient dashboard.
- **Journey Timeline**: `GET /api/patient/journey`
  - Returns clinical events (prescriptions, assessments, reports) in chronological order.
  - Retrieves and synthesizes a chronological timeline of patient-related interactions into unified `JourneyEvent` data structures.
  - **Authentication**: Required `Session` with role `PATIENT` only. Rejects with `401 Unauthorized` if conditions are unmet.
  - **Synthesis Mechanism**: Due to the architectural gap of an explicit `JourneyEvent` table in Prisma, this endpoint synthesizes events from the following existing models:
    1. `PatientHistory` -> mapped as `"report"`
    2. `PrescriptionRecord` -> mapped as `"consultation"`
    3. `RiskAssessment` -> mapped as `"assessment"`
    4. `ReportAnalysis` -> dynamically calculates the current algorithmic baseline for `"healthScore"` metrics.
  - **Next.js Caching**: Tagged internally with `patient-journey`. You can trigger a revalidation upon history creation using `revalidateTag("patient-journey")`.
  - **Schema Map**:
    ```json
    {
      "events": [
        {
           "id": "assess-cuid...",
           "date": "2026-03-29T10:00:00Z",
           "type": "assessment",
           "title": "Risk Assessment Complete",
           "description": "Recommended Action...",
           "status": "completed",
           "healthScore": 75,
           "sourceRefId": "cuid..."
        }
      ],
      "milestones": [
        {
           "id": "monitoring",
           "title": "Monitoring",
           "description": "AI tracking",
           "percentage": 85,
           "status": "active",
           "color": "text-rose-500"
        }
      ]
    }
    ```
- **Support**: `POST /api/patient/contact`
  - Routes queries to the assigned nurse or doctor.

---

## 3. Doctor & Clinical APIs

### Patient Management
- **Patient List**: `GET /api/doctor/patients`
- **Treatment Plan**: `POST /api/doctor/treatment-plan`
  - Payload: `{ patientHistoryId, diagnosis, medications, notes, followUpDate }`

### Digital Prescription Finalization
- **Server Action**: `generatePrescription`
  - **Location**: `src/actions/doctor/generate-prescription.ts`
  - **Auth**: `DOCTOR` role required.
  - **Workflow**: Renders HTML -> Puppeteer PDF -> Uploads to Cloudinary (PDF & Audio) -> Creates `PrescriptionRecord`.
- **REST Endpoint**: `POST /api/doctor/prescription`
  - **Payload (FormData)**: `riskAssessmentId`, `tests` (JSON), `notes`, `audioFile` (binary).
  - **Response**: `{ success, pdfUrl, audioUrl, recordId }`

---

## 4. Nurse & Risk Assessment APIs

### Assessment Management
- **Fetch Assessments**: `GET /api/nurse/risk-assessments`
  - Returns assessments sorted by urgency: `URGENT` -> `DANGEROUS` -> `MEDIUM` -> `LOW`.
- **Update Status**: `PATCH /api/nurse/update-risk-status`
  - **Payload**: `{ riskId, status }`
  - **Status Values**: `0` (Not Contacted), `1` (Contacted), `2` (Escalated).
- **Server Action**: `updateRiskAssessmentStatus(id, status)`
  - Directly updates DB and revalidates `/nurse/dashboard`.

### Risk Check Endpoints
- **Men's Risk Check**: `POST /api/risk-men`
- **Women's Risk Check**: `POST /api/risk-women`

---

## 5. AI, OCR & Utility APIs

### OCR & Analysis
- **OCR Extraction**: `POST /api/ocr`
  - **Payload**: `{ imageUrl: string }`
  - **Description**: Extracts text via Google Cloud Vision.
- **History Analysis**: `POST /api/ai/analyze-history`
  - **Payload**: `{ historyId: string }`
  - **Description**: Uses Gemini 2.0 Flash to categorize raw OCR text into drugs, tests, and procedures.
- **Reports Timeline Analysis**: `POST /api/ai/analyze-reports`
  - **Description**: Comprehensive Gemini-powered analysis of all reports and risk assessments.
  - **Returns**: Summary, risk level, issues, and health stability trends.

### General Utilities
- **General Image Upload**: `POST /api/upload`
  - Handles generic uploads to Cloudinary (restricted to Admin).
- **Patient Avatar Upload**: `POST /api/upload/patient-avatar`
  - Dedicated endpoint for patients to upload profile pictures.

---

## 6. Blog APIs
- **List Blogs**: `GET /api/blogs`
- **Manage Blogs**: `POST /api/blogs`
  - Requires Clerk Admin session for create/update operations.
