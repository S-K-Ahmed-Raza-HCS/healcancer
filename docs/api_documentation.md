# API Documentation: Hospital (Heal Cancer) Project

This document outlines the available API routes and their functionalities within the Hospital project.

## Authentication APIs

### 1. Clerk Authentication
- **Endpoint**: `/api/auth/*` (Managed by Clerk)
- **Description**: Handles sign-in, sign-up, and session management for Admins and Super Admins.
- **Middleware**: `src/middleware.ts` uses `clerkMiddleware()`.

### 2. NextAuth (Auth.js)
- **Endpoint**: `/api/auth/*`
- **Description**: Handles credentials-based authentication for Patients and Doctors.
- **Providers**: Credentials (Email/Password).
- **Session**: Session-based with JWT.

---

## AI & OCR APIs

### 1. OCR Extraction
- **Endpoint**: `POST /api/ocr`
- **Payload**: `{ imageUrl: string }`
- **Description**: Extracts raw text from a provided image URL using Google Cloud Vision.
- **Response**: `{ text: string }`

### 2. Patient History Analysis
- **Endpoint**: `POST /api/ai/analyze-history`
- **Payload**: `{ historyId: string }`
- **Description**: Analyzes raw OCR text using Gemini 2.0 Flash to categorize drugs, tests, and procedures.
- **Auth**: Requires `DOCTOR` role session.
- **Response**: `{ message: string, data: PatientHistoryDetails }`

---

## Patient APIs

### 1. Registration
- **Endpoint**: `POST /api/patient/registration` (via Server Action `registerUser`)
- **Description**: Handles new patient registration, generates a unique `patientId` (e.g., `HCS-0001-01`), and initial history submission.

### 2. Data Retrieval
- **Endpoint**: `GET /api/patient/history`
- **Description**: Retrieves history for the logged-in patient, including the human-readable `patientId`.

---

## Doctor APIs

### 1. Patient List
- **Endpoint**: `GET /api/doctor/patients` (Inferred)
- **Description**: Retrieves a list of patients assigned to or visible to the doctor.

### 2. Treatment Plan
- **Endpoint**: `POST /api/doctor/treatment-plan` (Inferred)
- **Payload**: `{ patientHistoryId, diagnosis, medications, notes, followUpDate }`
- **Description**: Creates a new treatment plan for a patient.

---

## Blog APIs

### 1. List Blogs
- **Endpoint**: `GET /api/blogs`
- **Description**: Retrieves public blogs.

### 2. Create/Update Blog
- **Endpoint**: `POST /api/blogs`
- **Description**: Admin/Super Admin creates or updates a blog post.
- **Auth**: Requires Clerk admin session.

---

## Risk Assessment APIs

### 1. Men's Risk Check
- **Endpoint**: `POST /api/risk-men`
- **Description**: Processes risk assessment data for men.

### 2. Women's Risk Check
- **Endpoint**: `POST /api/risk-women`
- **Description**: Processes risk assessment data for women.

---

## Utility APIs

### 1. Image Upload
- **Endpoint**: `POST /api/upload`
- **Description**: Handles image uploads to Cloudinary.
- **Response**: `{ url: string, public_id: string }`
