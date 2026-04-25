ALTER TABLE "RiskAssessment"
ADD COLUMN IF NOT EXISTS "triggerQuestionIds" JSONB;

UPDATE "RiskAssessment"
SET "bucket" = 'HIGH'
WHERE "bucket" IN ('URGENT', 'DANGEROUS');
