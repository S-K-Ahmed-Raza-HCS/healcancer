# Phase 1 Database Schema Parity Matrix

**Validation Date:** 2026-10-20  
**Target RDBMS:** PostgreSQL 16/17 (Local Test Instance: PostgreSQL 17.11 on Debian x86_64)  
**Source Datamodel:** [`prisma/schema.prisma`](file:///d:/Codes/GO/Heal-cancer/prisma/schema.prisma)  
**Migration DDL (Up):** [`backend/migrations/000001_init_schema.up.sql`](file:///d:/Codes/GO/Heal-cancer/backend/migrations/000001_init_schema.up.sql)  
**Migration DDL (Down):** [`backend/migrations/000001_init_schema.down.sql`](file:///d:/Codes/GO/Heal-cancer/backend/migrations/000001_init_schema.down.sql)  
**Status:** **100% PARITY VERIFIED**

---

## 1. Executive Summary

This document verifies the exact schema parity between the existing Next.js Prisma datamodel and the pure PostgreSQL DDL migration files developed for the Go backend. 

All 16 relational models, 4 custom enum types, 16 primary keys, 16 foreign key constraints, 10 unique indexes, and JSONB document columns have been empirically created and tested in a local PostgreSQL database (`healcancer_test`).

---

## 2. Enum Types Parity

| Enum Name | Prisma Definition | PostgreSQL DDL Definition | Parity Status |
| :--- | :--- | :--- | :---: |
| `Role` | `SUPERADMIN, ADMIN, DOCTOR, NURSE, LAB_OWNER, PATIENT, USER, PENDING` | `CREATE TYPE "Role" AS ENUM ('SUPERADMIN', 'ADMIN', 'DOCTOR', 'NURSE', 'LAB_OWNER', 'PATIENT', 'USER', 'PENDING');` | **MATCH** |
| `SubmissionType` | `diagnosed, prescription_upload, consultation` | `CREATE TYPE "SubmissionType" AS ENUM ('diagnosed', 'prescription_upload', 'consultation');` | **MATCH** |
| `HistoryStatus` | `pending, in_review, contacted` | `CREATE TYPE "HistoryStatus" AS ENUM ('pending', 'in_review', 'contacted');` | **MATCH** |
| `BlogStatus` | `DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, PUBLISHED` | `CREATE TYPE "BlogStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'PUBLISHED');` | **MATCH** |

---

## 3. Relational Table Parity Matrix (All 16 Models)

### 3.1 Model `User` (Authentication & Medical Staff)
- **Table Name:** `"User"`
- **Primary Key:** `id` (`TEXT NOT NULL PRIMARY KEY`)

| Column Name | Prisma Type | PostgreSQL Type | Nullable | Default Value | Constraints / Indexes |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `String` | `TEXT` | No | `cuid()` in app | Primary Key (`User_pkey`) |
| `clerkId` | `String?` | `TEXT` | Yes | `NULL` | Unique Index (`User_clerkId_key`) |
| `email` | `String` | `TEXT` | No | — | Unique Index (`User_email_key`) |
| `password` | `String?` | `TEXT` | Yes | `NULL` | Argon2id hash for staff |
| `firstName` | `String?` | `TEXT` | Yes | `NULL` | — |
| `lastName` | `String?` | `TEXT` | Yes | `NULL` | — |
| `imageUrl` | `String?` | `TEXT` | Yes | `NULL` | — |
| `role` | `Role` | `"Role"` | No | `'PENDING'` | Enum constraint |
| `qualification` | `String?` | `TEXT` | Yes | `NULL` | — |
| `experience` | `Int?` | `INTEGER` | Yes | `NULL` | — |
| `mustChangePassword` | `Boolean` | `BOOLEAN` | No | `true` | — |
| `createdAt` | `DateTime` | `TIMESTAMP(3)` | No | `CURRENT_TIMESTAMP` | — |
| `updatedAt` | `DateTime` | `TIMESTAMP(3)` | No | — | — |

---

### 3.2 Model `Patient` (Patient Records & Demographics)
- **Table Name:** `"Patient"`
- **Primary Key:** `id` (`TEXT NOT NULL PRIMARY KEY`)

| Column Name | Prisma Type | PostgreSQL Type | Nullable | Default Value | Constraints / Indexes |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `String` | `TEXT` | No | `cuid()` in app | Primary Key (`Patient_pkey`) |
| `patientId` | `String?` | `TEXT` | Yes | `NULL` | Unique Index (`Patient_patientId_key`) |
| `name` | `String` | `TEXT` | No | — | — |
| `email` | `String?` | `TEXT` | Yes | `NULL` | Unique Index (`Patient_email_key`) |
| `phone` | `String?` | `TEXT` | Yes | `NULL` | — |
| `password` | `String` | `TEXT` | No | — | Bcrypt hash |
| `relation` | `String?` | `TEXT` | Yes | `NULL` | — |
| `otpCode` | `String?` | `TEXT` | Yes | `NULL` | — |
| `otpExpires` | `DateTime?` | `TIMESTAMP(3)` | Yes | `NULL` | — |
| `createdAt` | `DateTime` | `TIMESTAMP(3)` | No | `CURRENT_TIMESTAMP` | — |
| `updatedAt` | `DateTime` | `TIMESTAMP(3)` | No | — | — |
| `profileImageUrl` | `String?` | `TEXT` | Yes | `NULL` | — |
| `phoneNumber` | `String?` | `TEXT` | Yes | `NULL` | — |
| `gender` | `String?` | `TEXT` | Yes | `NULL` | — |
| `dateOfBirth` | `DateTime?` | `TIMESTAMP(3)` | Yes | `NULL` | — |
| `bloodGroup` | `String?` | `TEXT` | Yes | `NULL` | — |
| `address` | `Json?` | `JSONB` | Yes | `NULL` | Validated JSON structure |
| `existingConditions`| `Json?` | `JSONB` | Yes | `NULL` | Clinical history |
| `allergies` | `Json?` | `JSONB` | Yes | `NULL` | Clinical history |
| `familyHistory` | `Json?` | `JSONB` | Yes | `NULL` | Clinical history |
| `currentMedications`| `Json?` | `JSONB` | Yes | `NULL` | Clinical history |
| `pastSurgeries` | `Json?` | `JSONB` | Yes | `NULL` | Clinical history |
| `lifestyle` | `Json?` | `JSONB` | Yes | `NULL` | Clinical history |
| `emergencyContact` | `Json?` | `JSONB` | Yes | `NULL` | Clinical history |

---

### 3.3 Model `ReportAnalysis` (AI Diagnostic Summaries)
- **Table Name:** `"ReportAnalysis"`
- **Primary Key:** `id` (`TEXT NOT NULL PRIMARY KEY`)

| Column Name | Prisma Type | PostgreSQL Type | Nullable | Default Value | Constraints / Indexes |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `String` | `TEXT` | No | `cuid()` in app | Primary Key (`ReportAnalysis_pkey`) |
| `patientId` | `String` | `TEXT` | No | — | Unique (`ReportAnalysis_patientId_key`), FK -> `Patient(id)` ON DELETE CASCADE |
| `lastAnalyzedAt`| `DateTime` | `TIMESTAMP(3)` | No | `CURRENT_TIMESTAMP` | — |
| `reportIds` | `Json` | `JSONB` | No | — | Array of report IDs |
| `analysis` | `Json` | `JSONB` | No | — | Gemini clinical analysis JSON |
| `version` | `Int` | `INTEGER` | No | `1` | Schema version counter |
| `createdAt` | `DateTime` | `TIMESTAMP(3)` | No | `CURRENT_TIMESTAMP` | — |
| `updatedAt` | `DateTime` | `TIMESTAMP(3)` | No | — | — |

---

### 3.4 Model `PatientHistory` (Clinical Intake & Submissions)
- **Table Name:** `"PatientHistory"`
- **Primary Key:** `id` (`TEXT NOT NULL PRIMARY KEY`)

| Column Name | Prisma Type | PostgreSQL Type | Nullable | Default Value | Constraints / Indexes |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `String` | `TEXT` | No | `uuid()` in app | Primary Key (`PatientHistory_pkey`) |
| `patientId` | `String` | `TEXT` | No | — | Unique (`PatientHistory_patientId_key`), FK -> `Patient(id)` ON DELETE CASCADE |
| `submissionType` | `SubmissionType`| `"SubmissionType"` | No | — | Enum constraint |
| `isAlreadyDiagnosed`| `Boolean?` | `BOOLEAN` | Yes | `NULL` | — |
| `cancerStage` | `String?` | `TEXT` | Yes | `NULL` | — |
| `prescriptionFiles` | `Json?` | `JSONB` | Yes | `NULL` | File URLs |
| `cloudinaryUrls` | `Json?` | `JSONB` | Yes | `NULL` | Cloudinary URLs |
| `consultationRequested`| `Boolean?` | `BOOLEAN` | Yes | `NULL` | — |
| `patientName` | `String` | `TEXT` | No | `'Unknown Patient'` | — |
| `age` | `Int` | `INTEGER` | No | `0` | — |
| `gender` | `String` | `TEXT` | No | `'Unknown'` | — |
| `weight` | `Float?` | `DOUBLE PRECISION`| Yes | `NULL` | — |
| `knownDiseases` | `String?` | `TEXT` | Yes | `NULL` | — |
| `additionalNotes` | `String?` | `TEXT` | Yes | `NULL` | — |
| `prescriptionImageUrl`| `String?` | `TEXT` | Yes | `NULL` | — |
| `ocrRawExtractedText` | `String?` | `TEXT` | Yes | `NULL` | Vision OCR dump |
| `status` | `HistoryStatus` | `"HistoryStatus"` | No | `'pending'` | Enum constraint |
| `createdAt` | `DateTime` | `TIMESTAMP(3)` | No | `CURRENT_TIMESTAMP` | — |
| `updatedAt` | `DateTime` | `TIMESTAMP(3)` | No | — | — |

---

### 3.5 Model `PatientHistoryDetails` (Clinical Drug & Radiation Details)
- **Table Name:** `"PatientHistoryDetails"`
- **Primary Key:** `id` (`TEXT NOT NULL PRIMARY KEY`)

| Column Name | Prisma Type | PostgreSQL Type | Nullable | Default Value | Constraints / Indexes |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `String` | `TEXT` | No | `uuid()` in app | Primary Key (`PatientHistoryDetails_pkey`) |
| `historyId` | `String` | `TEXT` | No | — | Unique (`PatientHistoryDetails_historyId_key`), FK -> `PatientHistory(id)` ON DELETE CASCADE |
| `drugExtracts` | `Json?` | `JSONB` | Yes | `NULL` | Chemotherapy drug JSON |
| `diagnosticProcedures`| `Json?`| `JSONB` | Yes | `NULL` | Diagnostics JSON |
| `surgicalRadiation` | `Json?` | `JSONB` | Yes | `NULL` | Radiation JSON |
| `summary` | `String?` | `TEXT` | Yes | `NULL` | AI summary |
| `createdAt` | `DateTime` | `TIMESTAMP(3)` | No | `CURRENT_TIMESTAMP` | — |
| `updatedAt` | `DateTime` | `TIMESTAMP(3)` | No | — | — |

---

### 3.6 Model `Blog` (Content Engine)
- **Table Name:** `"Blog"`
- **Primary Key:** `id` (`TEXT NOT NULL PRIMARY KEY`)

| Column Name | Prisma Type | PostgreSQL Type | Nullable | Default Value | Constraints / Indexes |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `id` | `String` | `TEXT` | No | `uuid()` in app | Primary Key (`Blog_pkey`) |
| `title` | `String` | `TEXT` | No | — | — |
| `slug` | `String` | `TEXT` | No | — | Unique Index (`Blog_slug_key`) |
| `content` | `Json` | `JSONB` | No | — | Editor rich content |
| `status` | `BlogStatus` | `"BlogStatus"` | No | `'DRAFT'` | Enum constraint |
| `isFeatured` | `Boolean` | `BOOLEAN` | No | `false` | — |
| `authorId` | `String` | `TEXT` | No | — | FK -> `User(clerkId)` ON DELETE RESTRICT |
| `approvedBy` | `String?` | `TEXT` | Yes | `NULL` | FK -> `User(clerkId)` ON DELETE SET NULL |
| `rejectionReason`| `String?` | `TEXT` | Yes | `NULL` | — |
| `featuredImage` | `String?` | `TEXT` | Yes | `NULL` | — |
| `createdAt` | `DateTime` | `TIMESTAMP(3)` | No | `CURRENT_TIMESTAMP` | — |
| `updatedAt` | `DateTime` | `TIMESTAMP(3)` | No | — | — |
| `blogAuthorId` | `String?` | `TEXT` | Yes | `NULL` | FK -> `Author(id)` ON DELETE SET NULL |
| `reviewerId` | `String?` | `TEXT` | Yes | `NULL` | FK -> `Reviewer(id)` ON DELETE SET NULL |
| `seoTitle` | `String?` | `TEXT` | Yes | `NULL` | — |
| `seoDescription`| `String?` | `TEXT` | Yes | `NULL` | — |
| `seoKeywords` | `String?` | `TEXT` | Yes | `NULL` | — |
| `directSummary` | `String?` | `TEXT` | Yes | `NULL` | — |

---

### 3.7 Models `Author` & `Reviewer` (Editorial & Medical Reviewers)
- **`Author` Table:** `id` (PK, TEXT), `name` (TEXT NOT NULL), `image` (TEXT), `description` (TEXT), `occupation` (TEXT), `position` (TEXT), `createdAt`, `updatedAt`.
- **`Reviewer` Table:** `id` (PK, TEXT), `name` (TEXT NOT NULL), `image` (TEXT), `description` (TEXT), `occupation` (TEXT), `signatureQuote` (TEXT), `career` (JSONB), `officeLocation` (TEXT), `createdAt`, `updatedAt`.

---

### 3.8 Model `Doctor` (External/Standalone Doctor Registry)
- **Table Name:** `"Doctor"`
- **Columns:** `id` (PK, TEXT), `name` (TEXT NOT NULL), `email` (TEXT NOT NULL UNIQUE), `qualification` (TEXT NOT NULL), `experience` (INTEGER NOT NULL), `password` (TEXT NOT NULL), `mustChangePassword` (BOOLEAN NOT NULL DEFAULT true), `role` (TEXT NOT NULL DEFAULT `'DOCTOR'`), `createdAt`, `updatedAt`.

---

### 3.9 Model `TreatmentPlan` (Clinical Regimens)
- **Table Name:** `"TreatmentPlan"`
- **Columns:**
  - `id`: TEXT PK
  - `doctorId`: TEXT NOT NULL (FK -> `Doctor(id)` ON DELETE RESTRICT)
  - `patientHistoryId`: TEXT NOT NULL (FK -> `PatientHistory(id)` ON DELETE RESTRICT)
  - `diagnosis`: TEXT NOT NULL
  - `medications`: JSONB NOT NULL
  - `notes`: TEXT
  - `followUpDate`: TIMESTAMP(3)
  - `createdAt`, `updatedAt`

---

### 3.10 Models `RiskAssessment` & `PrescriptionRecord`
- **`RiskAssessment` Table:**
  - `id`: TEXT PK
  - `name`: TEXT NOT NULL, `age`: INTEGER NOT NULL, `phone`: TEXT NOT NULL, `gender`: TEXT NOT NULL
  - `answers`: JSONB NOT NULL, `triggerQuestionIds`: JSONB, `bucket`: TEXT NOT NULL, `score`: INTEGER
  - `reasons`: JSONB NOT NULL, `recommendedAction`: TEXT NOT NULL, `email`: TEXT
  - `status`: INTEGER NOT NULL DEFAULT 0, `createdAt`, `updatedAt`
- **`PrescriptionRecord` Table:**
  - `id`: TEXT PK
  - `riskAssessmentId`: TEXT NOT NULL (FK -> `RiskAssessment(id)` ON DELETE RESTRICT)
  - `doctorId`: TEXT NOT NULL (FK -> `User(id)` ON DELETE RESTRICT)
  - `pdfUrl`: TEXT NOT NULL, `audioUrl`: TEXT NOT NULL, `tests`: JSONB NOT NULL, `notes`: TEXT, `createdAt`

---

### 3.11 Models `Comment`, `CommentLike`, `DataRecord`, `ContactInquiry`
- **`Comment`:** `id` (PK), `content`, `blogId` (FK -> `Blog(id)` CASCADE), `authorId` (FK -> `User(id)` CASCADE), `parentId` (FK -> `Comment(id)` CASCADE), `createdAt`, `updatedAt`.
- **`CommentLike`:** `id` (PK), `commentId` (FK -> `Comment(id)` CASCADE), `userId` (FK -> `User(id)` CASCADE), `createdAt`, `UNIQUE("commentId", "userId")`.
- **`DataRecord`:** `id` (PK), `title`, `description`, `status` (DEFAULT `'pending'`), `createdAt`, `updatedAt`.
- **`ContactInquiry`:** `id` (PK), `fullName`, `email`, `whoFor`, `message`, `phone`, `agree` (DEFAULT true), `status` (DEFAULT `'pending'`), `createdAt`, `updatedAt`.

---

## 4. Foreign Key Constraints & Referential Action Matrix

| Constraint Name | Source Table | Source Column | Target Table | Target Column | On Delete | On Update |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| `ReportAnalysis_patientId_fkey` | `ReportAnalysis` | `patientId` | `Patient` | `id` | **CASCADE** | CASCADE |
| `PatientHistory_patientId_fkey` | `PatientHistory` | `patientId` | `Patient` | `id` | **CASCADE** | CASCADE |
| `PatientHistoryDetails_historyId_fkey` | `PatientHistoryDetails`| `historyId` | `PatientHistory` | `id` | **CASCADE** | CASCADE |
| `Blog_authorId_fkey` | `Blog` | `authorId` | `User` | `clerkId` | **RESTRICT** | CASCADE |
| `Blog_approvedBy_fkey` | `Blog` | `approvedBy` | `User` | `clerkId` | **SET NULL** | CASCADE |
| `Blog_blogAuthorId_fkey` | `Blog` | `blogAuthorId` | `Author` | `id` | **SET NULL** | CASCADE |
| `Blog_reviewerId_fkey` | `Blog` | `reviewerId` | `Reviewer` | `id` | **SET NULL** | CASCADE |
| `TreatmentPlan_doctorId_fkey` | `TreatmentPlan` | `doctorId` | `Doctor` | `id` | **RESTRICT** | CASCADE |
| `TreatmentPlan_patientHistoryId_fkey` | `TreatmentPlan` | `patientHistoryId`| `PatientHistory`| `id` | **RESTRICT** | CASCADE |
| `PrescriptionRecord_riskAssessmentId_fkey` | `PrescriptionRecord` | `riskAssessmentId`| `RiskAssessment` | `id` | **RESTRICT** | CASCADE |
| `PrescriptionRecord_doctorId_fkey` | `PrescriptionRecord` | `doctorId` | `User` | `id` | **RESTRICT** | CASCADE |
| `Comment_blogId_fkey` | `Comment` | `blogId` | `Blog` | `id` | **CASCADE** | CASCADE |
| `Comment_authorId_fkey` | `Comment` | `authorId` | `User` | `id` | **CASCADE** | CASCADE |
| `Comment_parentId_fkey` | `Comment` | `parentId` | `Comment` | `id` | **CASCADE** | CASCADE |
| `CommentLike_commentId_fkey` | `CommentLike` | `commentId` | `Comment` | `id` | **CASCADE** | CASCADE |
| `CommentLike_userId_fkey` | `CommentLike` | `userId` | `User` | `id` | **CASCADE** | CASCADE |

---

## 5. Architectural Verification & Compatibility Findings

1. **Case-Sensitive Identifiers in PostgreSQL:**
   - Prisma creates tables and columns with double-quoted identifiers matching JavaScript casing (`"patientId"`, `"doctorId"`, `"PatientHistory"`).
   - In Go SQL queries (`backend/internal/repository/`), all column and table names must either be double-quoted or standard SQL queries must explicitly quote camelCase identifiers:
     `SELECT "patientId", "name" FROM "Patient" WHERE "id" = $1;`
2. **`clerkId` as a Foreign Key Target:**
   - Notice that `Blog.authorId` references `User.clerkId`, NOT `User.id`.
   - In PostgreSQL, foreign keys can only reference columns with a unique index. Because `"User_clerkId_key"` is created before the foreign key is attached, this constraint is 100% valid.
3. **Clinical Safety Cascade Isolation:**
   - Deleting a patient (`Patient`) cascades to their `PatientHistory` and `ReportAnalysis`.
   - However, if an oncologist has created an active `TreatmentPlan` referencing that history, deletion is **strictly blocked** by `TreatmentPlan_patientHistoryId_fkey` (`ON DELETE RESTRICT`), preventing accidental clinical data loss.
