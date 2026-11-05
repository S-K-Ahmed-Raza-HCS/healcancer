-- Migration 000003: Regional Desk, Partner Management & Consultation Inquiries
-- Expand before Contract: All changes additive and idempotent

ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'FOREIGN_ADMIN';

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "country" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "qualification" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "experience" INTEGER;

ALTER TABLE "RiskAssessment" ADD COLUMN IF NOT EXISTS "country" TEXT;
CREATE INDEX IF NOT EXISTS idx_risk_assessment_country ON "RiskAssessment" ("country");

CREATE TABLE IF NOT EXISTS "RegionalPartner" (
    "id" TEXT PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT,
    "address" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "whatsapp" TEXT,
    "email" TEXT,
    "website" TEXT,
    "services" JSONB NOT NULL DEFAULT '[]'::jsonb,
    "description" TEXT,
    "operatingHours" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdBy" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_regional_partner_country_type 
ON "RegionalPartner" ("country", "type", "isActive");

CREATE TABLE IF NOT EXISTS "ConsultationInquiry" (
    "id" TEXT PRIMARY KEY,
    "riskAssessmentId" TEXT,
    "partnerId" TEXT NOT NULL REFERENCES "RegionalPartner"("id") ON DELETE CASCADE,
    "patientName" TEXT NOT NULL,
    "patientPhone" TEXT NOT NULL,
    "patientEmail" TEXT,
    "country" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "status" INTEGER NOT NULL DEFAULT 0,
    "preferredDate" TEXT,
    "patientNotes" TEXT,
    "coordinatorNotes" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_consultation_inquiry_country_status 
ON "ConsultationInquiry" ("country", "status", "createdAt" DESC);

CREATE INDEX IF NOT EXISTS idx_consultation_inquiry_partner 
ON "ConsultationInquiry" ("partnerId");
