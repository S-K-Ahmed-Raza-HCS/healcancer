-- Test FK Constraints and Cascading Deletes

-- 1. Attempting to delete Patient while TreatmentPlan exists must FAIL with update or delete on table "PatientHistory" violates foreign key constraint "TreatmentPlan_patientHistoryId_fkey"
\echo '=== TEST 1: Expect FK RESTRICT error on Patient deletion while TreatmentPlan exists ==='
DELETE FROM "Patient" WHERE id = 'pat_syn_001';

-- 2. Delete TreatmentPlan first, then delete Patient.
\echo '=== TEST 2: Delete TreatmentPlan then delete Patient (Cascading to ReportAnalysis, PatientHistory, PatientHistoryDetails) ==='
DELETE FROM "TreatmentPlan" WHERE id = 'treat_syn_001';
DELETE FROM "Patient" WHERE id = 'pat_syn_001';

-- 3. Verify cascading delete wiped Patient, PatientHistory, PatientHistoryDetails, ReportAnalysis
\echo '=== TEST 3: Verify zero remaining records in Patient cascade chain ==='
SELECT 
    (SELECT count(*) FROM "Patient" WHERE id = 'pat_syn_001') AS patients_remaining,
    (SELECT count(*) FROM "ReportAnalysis" WHERE "patientId" = 'pat_syn_001') AS reports_remaining,
    (SELECT count(*) FROM "PatientHistory" WHERE id = 'hist_syn_001') AS history_remaining,
    (SELECT count(*) FROM "PatientHistoryDetails" WHERE id = 'det_syn_001') AS details_remaining;

-- 4. Verify Blog and Comment cascade delete
\echo '=== TEST 4: Delete Blog (Cascading to Comment and CommentLike) ==='
DELETE FROM "Blog" WHERE id = 'blog_syn_001';

SELECT 
    (SELECT count(*) FROM "Blog" WHERE id = 'blog_syn_001') AS blogs_remaining,
    (SELECT count(*) FROM "Comment" WHERE id = 'com_syn_001') AS comments_remaining,
    (SELECT count(*) FROM "CommentLike" WHERE id = 'like_syn_001') AS likes_remaining;
