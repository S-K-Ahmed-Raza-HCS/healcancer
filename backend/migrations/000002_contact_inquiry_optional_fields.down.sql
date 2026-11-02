-- Reversible rollback
ALTER TABLE "ContactInquiry" ALTER COLUMN "email" SET NOT NULL;
ALTER TABLE "ContactInquiry" ALTER COLUMN "whoFor" SET NOT NULL;
ALTER TABLE "ContactInquiry" ALTER COLUMN "message" SET NOT NULL;

