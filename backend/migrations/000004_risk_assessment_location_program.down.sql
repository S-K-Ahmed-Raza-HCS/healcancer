-- Reversion for migration 000004

DROP INDEX IF EXISTS idx_risk_assessment_program;
DROP INDEX IF EXISTS idx_risk_assessment_country_state_lga;

ALTER TABLE IF EXISTS "RiskAssessment" DROP COLUMN IF EXISTS "program";
ALTER TABLE IF EXISTS "RiskAssessment" DROP COLUMN IF EXISTS "lga";
ALTER TABLE IF EXISTS "RiskAssessment" DROP COLUMN IF EXISTS "state";

