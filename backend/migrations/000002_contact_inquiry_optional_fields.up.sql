-- Additive schema expansion: make email, whoFor, and message nullable in ContactInquiry
-- for quick care / WhatsApp lead generation inquiries.
ALTER TABLE "ContactInquiry" ALTER COLUMN "email" DROP NOT NULL;
ALTER TABLE "ContactInquiry" ALTER COLUMN "whoFor" DROP NOT NULL;
ALTER TABLE "ContactInquiry" ALTER COLUMN "message" DROP NOT NULL;

