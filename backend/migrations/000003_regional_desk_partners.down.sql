-- Reversion for migration 000003
DROP TABLE IF EXISTS "ConsultationInquiry" CASCADE;
DROP TABLE IF EXISTS "RegionalPartner" CASCADE;
DROP INDEX IF EXISTS idx_risk_assessment_country;
ALTER TABLE "RiskAssessment" DROP COLUMN IF EXISTS "country";
