-- Down Migration: 000001_init_schema.down.sql
-- Drops all foreign keys, tables, and custom enum types in reverse dependency order

-- Drop Tables in reverse dependency order
DROP TABLE IF EXISTS "ContactInquiry" CASCADE;
DROP TABLE IF EXISTS "CommentLike" CASCADE;
DROP TABLE IF EXISTS "Comment" CASCADE;
DROP TABLE IF EXISTS "PrescriptionRecord" CASCADE;
DROP TABLE IF EXISTS "RiskAssessment" CASCADE;
DROP TABLE IF EXISTS "TreatmentPlan" CASCADE;
DROP TABLE IF EXISTS "Doctor" CASCADE;
DROP TABLE IF EXISTS "DataRecord" CASCADE;
DROP TABLE IF EXISTS "Blog" CASCADE;
DROP TABLE IF EXISTS "Reviewer" CASCADE;
DROP TABLE IF EXISTS "Author" CASCADE;
DROP TABLE IF EXISTS "PatientHistoryDetails" CASCADE;
DROP TABLE IF EXISTS "PatientHistory" CASCADE;
DROP TABLE IF EXISTS "ReportAnalysis" CASCADE;
DROP TABLE IF EXISTS "Patient" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;

-- Drop Enums
DROP TYPE IF EXISTS "BlogStatus" CASCADE;
DROP TYPE IF EXISTS "HistoryStatus" CASCADE;
DROP TYPE IF EXISTS "SubmissionType" CASCADE;
DROP TYPE IF EXISTS "Role" CASCADE;
