-- Migration 000004: Add structured State, LGA, and Outreach Program fields to RiskAssessment
-- Expand before Contract: All changes additive and idempotent

ALTER TABLE "RiskAssessment" ADD COLUMN IF NOT EXISTS "state" TEXT;
ALTER TABLE "RiskAssessment" ADD COLUMN IF NOT EXISTS "lga" TEXT;
ALTER TABLE "RiskAssessment" ADD COLUMN IF NOT EXISTS "program" TEXT;
ALTER TABLE "RiskAssessment" ADD COLUMN IF NOT EXISTS "contactNotes" TEXT;
ALTER TABLE "RiskAssessment" ADD COLUMN IF NOT EXISTS "lastContactedAt" TIMESTAMP WITH TIME ZONE;

CREATE INDEX IF NOT EXISTS idx_risk_assessment_country_state_lga
ON "RiskAssessment" ("country", "state", "lga");

CREATE INDEX IF NOT EXISTS idx_risk_assessment_program
ON "RiskAssessment" ("program");
