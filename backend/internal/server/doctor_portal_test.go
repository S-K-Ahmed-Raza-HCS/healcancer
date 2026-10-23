package server_test

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/google/uuid"
	"healcancer/backend/internal/models"
)

func TestDoctorPortal_EndpointsAndAuthorization(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}
	ctx := context.Background()

	// 1. Create authenticated tokens for various roles
	_, _, docToken := createTestUserWithRole(t, models.RoleDoctor, "DoctorPass123!")
	_, _, superAdminToken := createTestUserWithRole(t, models.RoleSuperAdmin, "SuperAdmin123!")
	_, _, adminToken := createTestUserWithRole(t, models.RoleAdmin, "AdminPass123!")
	_, _, nurseToken := createTestUserWithRole(t, models.RoleNurse, "NursePass123!")

	// 2. Unauthenticated access -> 401
	unauthRoutes := []string{
		"/api/doctor/dashboard",
		"/api/doctor/prescription/nonexistent-id",
		"/api/doctor/treatment/nonexistent-id",
	}
	for _, route := range unauthRoutes {
		req := httptest.NewRequest(http.MethodGet, route, nil)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusUnauthorized {
			t.Errorf("expected 401 for unauthenticated %s, got %d", route, rr.Code)
		}
	}

	// 3. Unauthorized roles (Nurse, Admin) -> 403
	forbiddenTokens := []struct {
		name  string
		token string
	}{
		{"NURSE", nurseToken},
		{"ADMIN", adminToken},
	}
	for _, ft := range forbiddenTokens {
		for _, route := range unauthRoutes {
			req := httptest.NewRequest(http.MethodGet, route, nil)
			req.Header.Set("Authorization", "Bearer "+ft.token)
			rr := httptest.NewRecorder()
			srv.Router.ServeHTTP(rr, req)
			if rr.Code != http.StatusForbidden {
				t.Errorf("expected 403 for %s on %s, got %d", ft.name, route, rr.Code)
			}
		}
	}

	// 4. Nonexistent IDs return 404 for authorized Doctor
	nonexistentChecks := []string{
		"/api/doctor/prescription/00000000-0000-0000-0000-000000000000",
		"/api/doctor/treatment/00000000-0000-0000-0000-000000000000",
	}
	for _, route := range nonexistentChecks {
		req := httptest.NewRequest(http.MethodGet, route, nil)
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusNotFound {
			t.Errorf("expected 404 for doctor accessing %s, got %d", route, rr.Code)
		}
	}

	// 5. Seed synthetic Patient, PatientHistory, and RiskAssessment records for valid retrieval
	suffix := uuid.New().String()[:8]
	testPatientID := fmt.Sprintf("pat_doc_%s", suffix)
	testPatient := &models.Patient{
		ID:        testPatientID,
		Name:      "Synthetic Patient",
		CreatedAt: time.Now(),
		UpdatedAt: time.Now(),
	}
	_, err := srv.Repo.CreatePatient(ctx, testPatient, "test-doc-setup")
	if err != nil {
		t.Fatalf("failed to create test patient: %v", err)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "PatientHistory" WHERE "patientId" = $1`, testPatientID)
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Patient" WHERE "id" = $1`, testPatientID)
	})

	testHistoryID := fmt.Sprintf("hist_doc_%s", suffix)
	testHistory := &models.PatientHistory{
		ID:                  testHistoryID,
		PatientID:           testPatientID,
		SubmissionType:      models.SubmissionPrescriptionUpload,
		PatientName:         "Synthetic Patient",
		Age:                 48,
		Gender:              "Female",
		Status:              models.HistoryPending,
		OCRRawExtractedText: docStringPtr("Test OCR clinical prescription text extracted safely"),
		CreatedAt:           time.Now(),
		UpdatedAt:           time.Now(),
	}
	_, err = srv.Repo.CreatePatientHistory(ctx, testHistory, "test-doc-setup")
	if err != nil {
		t.Fatalf("failed to create test patient history: %v", err)
	}

	testRiskID := fmt.Sprintf("risk_doc_%s", suffix)
	testRisk := &models.RiskAssessment{
		ID:                testRiskID,
		Name:              "Synthetic Patient",
		Age:               48,
		Phone:             "+919876543210",
		Gender:            "WOMEN",
		Answers:           json.RawMessage(`{"q1": true}`),
		Bucket:            "HIGH",
		Score:             docIntPtr(8),
		Reasons:           json.RawMessage(`["Severe symptoms noted"]`),
		RecommendedAction: "Consult Oncologist Immediately",
		Status:            2, // Escalated
		CreatedAt:         time.Now(),
		UpdatedAt:         time.Now(),
	}
	_, err = srv.Repo.CreateRiskAssessment(ctx, testRisk)
	if err != nil {
		t.Fatalf("failed to create test risk assessment: %v", err)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "RiskAssessment" WHERE "id" = $1`, testRiskID)
	})

	// 6. Test GET /api/doctor/dashboard with DOCTOR token -> 200
	req := httptest.NewRequest(http.MethodGet, "/api/doctor/dashboard", nil)
	req.Header.Set("Authorization", "Bearer "+docToken)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for doctor dashboard, got %d: %s", rr.Code, rr.Body.String())
	}

	var dashResp map[string]any
	if err := json.Unmarshal(rr.Body.Bytes(), &dashResp); err != nil {
		t.Fatalf("failed to parse dashboard JSON: %v", err)
	}
	if _, ok := dashResp["doctor"]; !ok {
		t.Errorf("missing 'doctor' field in dashboard response")
	}
	if _, ok := dashResp["patientHistory"]; !ok {
		t.Errorf("missing 'patientHistory' field in dashboard response")
	}
	if _, ok := dashResp["riskAssessments"]; !ok {
		t.Errorf("missing 'riskAssessments' field in dashboard response")
	}

	// 7. Test GET /api/doctor/dashboard with SUPERADMIN token -> 200
	req = httptest.NewRequest(http.MethodGet, "/api/doctor/dashboard", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for superadmin accessing doctor dashboard, got %d", rr.Code)
	}

	// 8. Test GET /api/doctor/prescription/{riskId} with DOCTOR token -> 200
	req = httptest.NewRequest(http.MethodGet, "/api/doctor/prescription/"+testRiskID, nil)
	req.Header.Set("Authorization", "Bearer "+docToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for doctor prescription context, got %d: %s", rr.Code, rr.Body.String())
	}
	var rxResp map[string]any
	if err := json.Unmarshal(rr.Body.Bytes(), &rxResp); err != nil {
		t.Fatalf("failed to parse prescription context JSON: %v", err)
	}
	if _, ok := rxResp["assessment"]; !ok {
		t.Errorf("missing 'assessment' field in prescription response")
	}

	// 9. Test GET /api/doctor/treatment/{id} with DOCTOR token -> 200
	req = httptest.NewRequest(http.MethodGet, "/api/doctor/treatment/"+testHistoryID, nil)
	req.Header.Set("Authorization", "Bearer "+docToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for doctor treatment context, got %d: %s", rr.Code, rr.Body.String())
	}
	var treatResp map[string]any
	if err := json.Unmarshal(rr.Body.Bytes(), &treatResp); err != nil {
		t.Fatalf("failed to parse treatment context JSON: %v", err)
	}
	if _, ok := treatResp["patientHistory"]; !ok {
		t.Errorf("missing 'patientHistory' field in treatment response")
	}
}

func docStringPtr(s string) *string {
	return &s
}

func docIntPtr(i int) *int {
	return &i
}
