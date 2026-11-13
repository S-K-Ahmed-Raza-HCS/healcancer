package server_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/google/uuid"
	"healcancer/backend/internal/models"
)

func TestBatch3_RiskScreening_PublicEndpoints(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	// 1. POST /api/risk-men - Missing required fields -> 400 Bad Request
	req := httptest.NewRequest(http.MethodPost, "/api/risk-men", bytes.NewBufferString(`{"name":""}`))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty risk-men submission, got %d", rr.Code)
	}

	// 2. POST /api/risk-men - Valid submission with moderate tobacco -> MEDIUM Risk
	tag := uuid.New().String()[:8]
	validMenPayload := fmt.Sprintf(`{
		"name": "Men Screening Candidate %s",
		"age": 48,
		"phone": "+1-555-0199",
		"email": "men_%s@test.local",
		"answers": {
			"q12": "heavy",
			"q8": "minor_change"
		}
	}`, tag, tag)

	req = httptest.NewRequest(http.MethodPost, "/api/risk-men", bytes.NewBufferString(validMenPayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid risk-men screening, got %d: %s", rr.Code, rr.Body.String())
	}

	var menResp struct {
		Bucket             string   `json:"bucket"`
		Score              int      `json:"score"`
		Reasons            []string `json:"reasons"`
		TriggerQuestionIDs []string `json:"triggerQuestionIds"`
		RecommendedAction  string   `json:"recommendedAction"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &menResp)
	if menResp.Bucket != "MEDIUM" {
		t.Errorf("expected bucket MEDIUM, got %s", menResp.Bucket)
	}
	if menResp.Score <= 0 {
		t.Errorf("expected positive score, got %d", menResp.Score)
	}
	if len(menResp.TriggerQuestionIDs) == 0 || menResp.TriggerQuestionIDs[0] != "q12" {
		t.Errorf("expected q12 in triggerQuestionIds, got %v", menResp.TriggerQuestionIDs)
	}

	// 3. POST /api/risk-women - Valid submission with high-risk bleeding -> HIGH Risk (Override OV1)
	validWomenPayload := fmt.Sprintf(`{
		"name": "Women Screening Candidate %s",
		"age": 58,
		"phone": "+1-555-0188",
		"email": "women_%s@test.local",
		"answers": {
			"q2": "post_meno_coital"
		}
	}`, tag, tag)

	req = httptest.NewRequest(http.MethodPost, "/api/risk-women", bytes.NewBufferString(validWomenPayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid risk-women screening, got %d: %s", rr.Code, rr.Body.String())
	}

	var womenResp struct {
		Bucket             string   `json:"bucket"`
		Score              int      `json:"score"`
		Reasons            []string `json:"reasons"`
		TriggerQuestionIDs []string `json:"triggerQuestionIds"`
		RecommendedAction  string   `json:"recommendedAction"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &womenResp)
	if womenResp.Bucket != "HIGH" {
		t.Errorf("expected bucket HIGH for post-menopausal bleeding, got %s", womenResp.Bucket)
	}
	if womenResp.RecommendedAction != "Refer to oncology / specialist within 48-72 hours" {
		t.Errorf("unexpected action: %s", womenResp.RecommendedAction)
	}

	// 4. POST /api/risk-women with Nigeria country missing state/LGA -> 400 Bad Request
	ngMissingLocPayload := `{
		"name": "Nigeria Missing Location",
		"age": 42,
		"phone": "+2348012345678",
		"country": "Nigeria",
		"answers": {"q2": "no"}
	}`
	req = httptest.NewRequest(http.MethodPost, "/api/risk-women", bytes.NewBufferString(ngMissingLocPayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for Nigeria assessment without state/LGA, got %d: %s", rr.Code, rr.Body.String())
	}

	// 5. POST /api/risk-women with Nigeria invalid LGA for State -> 400 Bad Request
	ngBadLgaPayload := `{
		"name": "Nigeria Mismatched LGA",
		"age": 42,
		"phone": "+2348012345678",
		"country": "Nigeria",
		"state": "Lagos",
		"lga": "Nsukka",
		"answers": {"q2": "no"}
	}`
	req = httptest.NewRequest(http.MethodPost, "/api/risk-women", bytes.NewBufferString(ngBadLgaPayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for mismatched Nigeria LGA, got %d: %s", rr.Code, rr.Body.String())
	}

	// 6. POST /api/risk-women with valid Nigeria State + LGA + Program -> 200 OK
	ngValidPayload := fmt.Sprintf(`{
		"name": "Nigeria Valid %s",
		"age": 42,
		"phone": "+2348012345678",
		"country": "Nigeria",
		"state": "Enugu",
		"lga": "Nsukka",
		"program": "Enugu-Pink-Outreach",
		"answers": {"q2": "no"}
	}`, tag)
	req = httptest.NewRequest(http.MethodPost, "/api/risk-women", bytes.NewBufferString(ngValidPayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for valid Nigeria assessment with state & LGA, got %d: %s", rr.Code, rr.Body.String())
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "RiskAssessment" WHERE "email" IN ($1, $2) OR "name" = $3`,
			fmt.Sprintf("men_%s@test.local", tag), fmt.Sprintf("women_%s@test.local", tag), fmt.Sprintf("Nigeria Valid %s", tag))
	})
}

func TestBatch3_NurseWorkflow_And_PrioritySorting(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	nurseClerkID := "clerk_nurse_" + uuid.New().String()[:8]
	userClerkID := "clerk_patuser_" + uuid.New().String()[:8]

	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "User" ("id", "clerkId", "email", "firstName", "lastName", "role", "createdAt", "updatedAt")
		VALUES 
			(gen_random_uuid()::text, $1, $1 || '@test.local', 'Nurse', 'One', 'NURSE', NOW(), NOW()),
			(gen_random_uuid()::text, $2, $2 || '@test.local', 'Regular', 'Patient', 'USER', NOW(), NOW())
		ON CONFLICT DO NOTHING;
	`, nurseClerkID, userClerkID)
	if err != nil {
		t.Fatalf("failed to insert test nurse/user: %v", err)
	}

	nurseToken, _ := srv.TokenManager.GenerateTokenWithClerkID("usr_nurse", &nurseClerkID, nurseClerkID+"@test.local", "Nurse Staff", models.RoleNurse, nil)
	userToken, _ := srv.TokenManager.GenerateTokenWithClerkID("usr_patient", &userClerkID, userClerkID+"@test.local", "Regular User", models.RoleUser, nil)

	// 1. GET /api/nurse/risk-assessments - Unauthenticated -> 401
	req := httptest.NewRequest(http.MethodGet, "/api/nurse/risk-assessments", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated nurse endpoint, got %d", rr.Code)
	}

	// 2. GET /api/nurse/risk-assessments - Unauthorized Role (USER) -> 403
	req = httptest.NewRequest(http.MethodGet, "/api/nurse/risk-assessments", nil)
	req.Header.Set("Authorization", "Bearer "+userToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for non-nurse role accessing nurse assessments, got %d", rr.Code)
	}

	// 3. Seed synthetic assessments: Low, Medium, High priority to test priority sorting
	lowID := uuid.New().String()
	medID := uuid.New().String()
	highID := uuid.New().String()

	_, err = srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "RiskAssessment" ("id", "name", "age", "phone", "gender", "answers", "bucket", "score", "reasons", "recommendedAction", "status", "createdAt", "updatedAt")
		VALUES 
			($1, 'Patient Low', 30, '+1000', 'MEN', '{}', 'LOW', 2, '[]', 'Routine', 0, NOW() - INTERVAL '3 hours', NOW()),
			($2, 'Patient Medium', 45, '+2000', 'MEN', '{}', 'MEDIUM', 10, '[]', 'Investigate', 0, NOW() - INTERVAL '2 hours', NOW()),
			($3, 'Patient High', 60, '+3000', 'WOMEN', '{}', 'HIGH', 25, '[]', 'Referral', 0, NOW() - INTERVAL '1 hour', NOW());
	`, lowID, medID, highID)
	if err != nil {
		t.Fatalf("failed to insert priority seed assessments: %v", err)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "RiskAssessment" WHERE "id" IN ($1, $2, $3)`, lowID, medID, highID)
	})

	// 4. GET /api/nurse/risk-assessments - Nurse access -> 200 OK (Verified priority sorting: HIGH before MEDIUM before LOW)
	req = httptest.NewRequest(http.MethodGet, "/api/nurse/risk-assessments", nil)
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for nurse assessments list, got %d: %s", rr.Code, rr.Body.String())
	}

	var list []models.RiskAssessment
	_ = json.Unmarshal(rr.Body.Bytes(), &list)
	if len(list) < 3 {
		t.Fatalf("expected at least 3 assessments, got %d", len(list))
	}

	// Find the positions of our seeded items
	highIdx, medIdx, lowIdx := -1, -1, -1
	for idx, item := range list {
		if item.ID == highID {
			highIdx = idx
		}
		if item.ID == medID {
			medIdx = idx
		}
		if item.ID == lowID {
			lowIdx = idx
		}
	}
	if !(highIdx < medIdx && medIdx < lowIdx) {
		t.Errorf("priority sorting failed: expected highIdx (%d) < medIdx (%d) < lowIdx (%d)", highIdx, medIdx, lowIdx)
	}

	// 5. PATCH /api/nurse/update-risk-status - Invalid payload -> 400 Bad Request
	req = httptest.NewRequest(http.MethodPatch, "/api/nurse/update-risk-status", bytes.NewBufferString(`{"riskId":""}`))
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty status update, got %d", rr.Code)
	}

	// 6. PATCH /api/nurse/update-risk-status - Nonexistent record -> 404 Not Found
	nonExistentID := uuid.New().String()
	req = httptest.NewRequest(http.MethodPatch, "/api/nurse/update-risk-status", bytes.NewBufferString(fmt.Sprintf(`{"riskId":"%s","status":1}`, nonExistentID)))
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNotFound {
		t.Errorf("expected 404 for nonexistent risk record, got %d", rr.Code)
	}

	// 7. PATCH /api/nurse/update-risk-status - Valid status transition: 0 -> 1 (Contacted)
	req = httptest.NewRequest(http.MethodPatch, "/api/nurse/update-risk-status", bytes.NewBufferString(fmt.Sprintf(`{"riskId":"%s","status":1}`, highID)))
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for nurse status update, got %d: %s", rr.Code, rr.Body.String())
	}

	var updated models.RiskAssessment
	_ = json.Unmarshal(rr.Body.Bytes(), &updated)
	if updated.ID != highID || updated.Status != 1 {
		t.Errorf("expected status 1, got %+v", updated)
	}

	// 8. POST /api/actions/risk/update-status - Server Action parity: transition 1 -> 2 (Escalated)
	req = httptest.NewRequest(http.MethodPost, "/api/actions/risk/update-status", bytes.NewBufferString(fmt.Sprintf(`{"id":"%s","status":2}`, highID)))
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for server action update status, got %d: %s", rr.Code, rr.Body.String())
	}

	var actionResp map[string]any
	_ = json.Unmarshal(rr.Body.Bytes(), &actionResp)
	if actionResp["success"] != true {
		t.Errorf("expected success true, got %v", actionResp)
	}

	// Verify status is now 2 in DB
	var finalStatus int
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT "status" FROM "RiskAssessment" WHERE "id" = $1`, highID).Scan(&finalStatus)
	if finalStatus != 2 {
		t.Errorf("expected status in DB to be 2, got %d", finalStatus)
	}

	// 9. Boundary: Status out of range (< 0 or > 2) -> 400 Bad Request
	req = httptest.NewRequest(http.MethodPatch, "/api/nurse/update-risk-status", bytes.NewBufferString(fmt.Sprintf(`{"riskId":"%s","status":99}`, highID)))
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for out-of-range status 99, got %d", rr.Code)
	}

	req = httptest.NewRequest(http.MethodPatch, "/api/nurse/update-risk-status", bytes.NewBufferString(fmt.Sprintf(`{"riskId":"%s","status":-1}`, highID)))
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for out-of-range status -1, got %d", rr.Code)
	}
}

func TestBatch3_Nurse_StrictRoleEnforcementAndV1Parity(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	nurseToken, _ := srv.TokenManager.GenerateToken("nurse-role-test-01", "nurse.role@hospital.test", "Nurse Tester", models.RoleNurse, nil)
	doctorToken, _ := srv.TokenManager.GenerateToken("doctor-role-test-01", "doc.role@hospital.test", "Doctor Tester", models.RoleDoctor, nil)
	patientToken, _ := srv.TokenManager.GenerateToken("patient-role-test-01", "pat.role@hospital.test", "Patient Tester", models.RolePatient, nil)
	adminToken, _ := srv.TokenManager.GenerateToken("admin-role-test-01", "admin.role@hospital.test", "Admin Tester", models.RoleAdmin, nil)
	superadminToken, _ := srv.TokenManager.GenerateToken("sa-role-test-01", "sa.role@hospital.test", "Super Admin Tester", models.RoleSuperAdmin, nil)

	// 1. GET /api/nurse/risk-assessments - Unauthenticated (401)
	req := httptest.NewRequest(http.MethodGet, "/api/nurse/risk-assessments", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauth GET /api/nurse/risk-assessments, got %d", rr.Code)
	}

	// 2. GET /api/nurse/risk-assessments - Doctor Role Forbidden (403)
	req = httptest.NewRequest(http.MethodGet, "/api/nurse/risk-assessments", nil)
	req.Header.Set("Authorization", "Bearer "+doctorToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for doctor role on /api/nurse/risk-assessments, got %d", rr.Code)
	}

	// 3. GET /api/nurse/risk-assessments - Patient Role Forbidden (403)
	req = httptest.NewRequest(http.MethodGet, "/api/nurse/risk-assessments", nil)
	req.Header.Set("Authorization", "Bearer "+patientToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for patient role on /api/nurse/risk-assessments, got %d", rr.Code)
	}

	// 4. GET /api/nurse/risk-assessments - Nurse Allowed (200)
	req = httptest.NewRequest(http.MethodGet, "/api/nurse/risk-assessments", nil)
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for nurse role on /api/nurse/risk-assessments, got %d", rr.Code)
	}

	// 5. GET /api/nurse/risk-assessments - Admin Allowed (200)
	req = httptest.NewRequest(http.MethodGet, "/api/nurse/risk-assessments", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for admin role on /api/nurse/risk-assessments, got %d", rr.Code)
	}

	// 6. GET /api/nurse/risk-assessments - SuperAdmin Allowed (200)
	req = httptest.NewRequest(http.MethodGet, "/api/nurse/risk-assessments", nil)
	req.Header.Set("Authorization", "Bearer "+superadminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for superadmin role on /api/nurse/risk-assessments, got %d", rr.Code)
	}

	// 7. PATCH /api/nurse/update-risk-status - Role Boundary Checks
	req = httptest.NewRequest(http.MethodPatch, "/api/nurse/update-risk-status", bytes.NewBufferString(`{"status":1}`))
	req.Header.Set("Authorization", "Bearer "+doctorToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for doctor on update-risk-status, got %d", rr.Code)
	}

	req = httptest.NewRequest(http.MethodPatch, "/api/nurse/update-risk-status", bytes.NewBufferString(`{"status":1}`))
	req.Header.Set("Authorization", "Bearer "+patientToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for patient on update-risk-status, got %d", rr.Code)
	}

	// 8. POST /api/actions/risk/update-status - Role Boundary Checks
	req = httptest.NewRequest(http.MethodPost, "/api/actions/risk/update-status", bytes.NewBufferString(`{"id":"fake","status":1}`))
	req.Header.Set("Authorization", "Bearer "+doctorToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for doctor on actions/risk/update-status, got %d", rr.Code)
	}

	req = httptest.NewRequest(http.MethodPost, "/api/actions/risk/update-status", bytes.NewBufferString(`{"id":"fake","status":1}`))
	req.Header.Set("Authorization", "Bearer "+patientToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for patient on actions/risk/update-status, got %d", rr.Code)
	}

	// 9. /v1 Alias Parity
	// 9a. /api/v1/nurse/risk-assessments - Doctor 403, Nurse 200
	req = httptest.NewRequest(http.MethodGet, "/api/v1/nurse/risk-assessments", nil)
	req.Header.Set("Authorization", "Bearer "+doctorToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for doctor on /api/v1/nurse/risk-assessments, got %d", rr.Code)
	}

	req = httptest.NewRequest(http.MethodGet, "/api/v1/nurse/risk-assessments", nil)
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for nurse on /api/v1/nurse/risk-assessments, got %d", rr.Code)
	}

	// 9b. /api/v1/nurse/update-risk-status - Doctor 403, Nurse reaches handler (400 for bad input)
	req = httptest.NewRequest(http.MethodPatch, "/api/v1/nurse/update-risk-status", bytes.NewBufferString(`{}`))
	req.Header.Set("Authorization", "Bearer "+doctorToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for doctor on /api/v1/nurse/update-risk-status, got %d", rr.Code)
	}

	req = httptest.NewRequest(http.MethodPatch, "/api/v1/nurse/update-risk-status", bytes.NewBufferString(`{}`))
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for nurse empty payload on /api/v1/nurse/update-risk-status, got %d", rr.Code)
	}

	// 9c. /api/v1/actions/risk/update-status - Doctor 403, Nurse reaches handler (400 for bad input)
	req = httptest.NewRequest(http.MethodPost, "/api/v1/actions/risk/update-status", bytes.NewBufferString(`{}`))
	req.Header.Set("Authorization", "Bearer "+doctorToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for doctor on /api/v1/actions/risk/update-status, got %d", rr.Code)
	}

	req = httptest.NewRequest(http.MethodPost, "/api/v1/actions/risk/update-status", bytes.NewBufferString(`{}`))
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for nurse empty payload on /api/v1/actions/risk/update-status, got %d", rr.Code)
	}
}

