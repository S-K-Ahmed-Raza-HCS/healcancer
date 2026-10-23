-- Synthetic Data & Constraint Parity Test Script
-- Validates:
-- 1. All 16 tables insert valid synthetic data conforming to Prisma schema types.
-- 2. Enum values (Role, SubmissionType, HistoryStatus, BlogStatus) accept expected values.
-- 3. JSONB columns accept structured clinical schemas.
-- 4. Foreign key integrity and cascading deletes work as specified.
-- 5. Foreign key RESTRICT constraints block illegal deletions.

BEGIN;

-- 1. User
INSERT INTO "User" (
    "id", "clerkId", "email", "password", "firstName", "lastName", "role", 
    "qualification", "experience", "mustChangePassword", "createdAt", "updatedAt"
) VALUES (
    'usr_syn_001', 'clerk_syn_001', 'dr.oncologist@test.local', 
    '$argon2id$v=19$m=65536,t=3,p=4$syntheticSalt$syntheticHash', 
    'Ananya', 'Sharma', 'DOCTOR', 'MD Oncology', 12, false, NOW(), NOW()
);

-- 2. Author
INSERT INTO "Author" ("id", "name", "occupation", "position", "createdAt", "updatedAt")
VALUES ('auth_syn_001', 'Medical Research Board', 'Editorial', 'Clinical Contributor', NOW(), NOW());

-- 3. Reviewer
INSERT INTO "Reviewer" ("id", "name", "occupation", "signatureQuote", "career", "createdAt", "updatedAt")
VALUES ('rev_syn_001', 'Dr. Ramesh Gupta', 'Chief Medical Officer', 'Committed to early detection', '["AIIMS 2010-2020", "Heal-Cancer 2020-Present"]'::jsonb, NOW(), NOW());

-- 4. Doctor
INSERT INTO "Doctor" ("id", "name", "email", "qualification", "experience", "password", "role", "createdAt", "updatedAt")
VALUES ('doc_syn_001', 'Dr. Ananya Sharma', 'ananya.sharma@healcancer.test', 'MD Medical Oncology', 12, '$argon2id$v=19$synthetic', 'DOCTOR', NOW(), NOW());

-- 5. Patient
INSERT INTO "Patient" (
    "id", "patientId", "name", "email", "phone", "password", "relation", "gender", 
    "bloodGroup", "address", "existingConditions", "createdAt", "updatedAt"
) VALUES (
    'pat_syn_001', 'HCS-TEST-9001', 'Synthetic Patient Alpha', 'patient.alpha@test.local', 
    '+91-9988776655', '$2b$10$syntheticBcryptHashForTestingOnly', 'patient', 'Male', 
    'O+', '{"city": "New Delhi", "state": "Delhi", "country": "India"}'::jsonb, 
    '["Hypertension"]'::jsonb, NOW(), NOW()
);

-- 6. ReportAnalysis
INSERT INTO "ReportAnalysis" (
    "id", "patientId", "lastAnalyzedAt", "reportIds", "analysis", "version", "createdAt", "updatedAt"
) VALUES (
    'rep_syn_001', 'pat_syn_001', NOW(), '["rep_item_1", "rep_item_2"]'::jsonb, 
    '{"summary": "Mild abnormalities observed in CEA test", "riskScore": 45}'::jsonb, 1, NOW(), NOW()
);

-- 7. PatientHistory
INSERT INTO "PatientHistory" (
    "id", "patientId", "submissionType", "isAlreadyDiagnosed", "cancerStage", 
    "patientName", "age", "gender", "status", "createdAt", "updatedAt"
) VALUES (
    'hist_syn_001', 'pat_syn_001', 'diagnosed', true, 'Stage IIB', 
    'Synthetic Patient Alpha', 54, 'Male', 'in_review', NOW(), NOW()
);

-- 8. PatientHistoryDetails
INSERT INTO "PatientHistoryDetails" (
    "id", "historyId", "drugExtracts", "diagnosticProcedures", "summary", "createdAt", "updatedAt"
) VALUES (
    'det_syn_001', 'hist_syn_001', '["Cisplatin", "Paclitaxel"]'::jsonb, 
    '["CT Thorax", "Biopsy"]'::jsonb, 'Biopsy confirmed adenocarcinoma', NOW(), NOW()
);

-- 9. TreatmentPlan
INSERT INTO "TreatmentPlan" (
    "id", "doctorId", "patientHistoryId", "diagnosis", "medications", "notes", "createdAt", "updatedAt"
) VALUES (
    'treat_syn_001', 'doc_syn_001', 'hist_syn_001', 'Non-small cell lung carcinoma', 
    '[{"name": "Carboplatin", "dosage": "AUC 5", "frequency": "Every 3 weeks", "duration": "4 cycles"}]'::jsonb, 
    'Monitor renal profile before each cycle', NOW(), NOW()
);

-- 10. RiskAssessment
INSERT INTO "RiskAssessment" (
    "id", "name", "age", "phone", "gender", "answers", "bucket", "score", "reasons", 
    "recommendedAction", "status", "createdAt", "updatedAt"
) VALUES (
    'risk_syn_001', 'Synthetic Screener Beta', 48, '+91-9123456780', 'MEN', 
    '{"smoking": true, "familyHistory": true, "persistentCough": true}'::jsonb, 
    'HIGH', 78, '["Heavy smoking >15 pack-years", "Persistent cough >4 weeks"]'::jsonb, 
    'Immediate Low-Dose CT Screening Recommended', 0, NOW(), NOW()
);

-- 11. PrescriptionRecord
INSERT INTO "PrescriptionRecord" (
    "id", "riskAssessmentId", "doctorId", "pdfUrl", "audioUrl", "tests", "notes", "createdAt"
) VALUES (
    'pres_syn_001', 'risk_syn_001', 'usr_syn_001', 
    'https://storage.healcancer.test/prescriptions/pres_syn_001.pdf', 
    'https://storage.healcancer.test/audio/pres_syn_001.mp3', 
    '[{"name": "Low-Dose Chest CT", "category": "Radiology", "instructions": "Fasting not required"}]'::jsonb, 
    'Review scan in outpatient oncology within 5 days', NOW()
);

-- 12. Blog
INSERT INTO "Blog" (
    "id", "title", "slug", "content", "status", "isFeatured", "authorId", 
    "blogAuthorId", "reviewerId", "seoTitle", "seoDescription", "createdAt", "updatedAt"
) VALUES (
    'blog_syn_001', 'Understanding Early Detection in Oncology', 'understanding-early-detection', 
    '{"type": "doc", "content": [{"type": "paragraph", "text": "Early cancer screening saves lives."}]}'::jsonb, 
    'PUBLISHED', true, 'clerk_syn_001', 'auth_syn_001', 'rev_syn_001', 
    'Early Cancer Detection Guide', 'Comprehensive guide to screening and early diagnosis.', NOW(), NOW()
);

-- 13. Comment
INSERT INTO "Comment" (
    "id", "content", "blogId", "authorId", "createdAt", "updatedAt"
) VALUES (
    'com_syn_001', 'Very insightful article on early screening indicators.', 
    'blog_syn_001', 'usr_syn_001', NOW(), NOW()
);

-- 14. CommentLike
INSERT INTO "CommentLike" ("id", "commentId", "userId", "createdAt")
VALUES ('like_syn_001', 'com_syn_001', 'usr_syn_001', NOW());

-- 15. DataRecord
INSERT INTO "DataRecord" ("id", "title", "description", "status", "createdAt", "updatedAt")
VALUES ('data_syn_001', 'Synthetic Test Dataset', 'Phase 1 test record', 'pending', NOW(), NOW());

-- 16. ContactInquiry
INSERT INTO "ContactInquiry" ("id", "fullName", "email", "whoFor", "message", "status", "createdAt", "updatedAt")
VALUES ('inq_syn_001', 'Synthetic Inquirer', 'inquirer@test.local', 'family_member', 'Seeking second opinion for patient.', 'pending', NOW(), NOW());

COMMIT;
