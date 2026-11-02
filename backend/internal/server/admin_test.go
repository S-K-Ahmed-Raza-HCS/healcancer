package server_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/google/uuid"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/sakhi"
)

// Helper to generate a unique staff user with specified role and return token
func createTestUserWithRole(t *testing.T, role models.Role, password string) (string, string, string) {
	t.Helper()
	srv := getTestServer(t)
	ctx := context.Background()

	suffix := uuid.New().String()[:8]
	userID := uuid.New().String()
	email := fmt.Sprintf("test_%s_%s@test.local", strings.ToLower(string(role)), suffix)
	first := "Test"
	last := string(role)
	hashed, err := srv.Verifier.HashPassword(password)
	if err != nil {
		t.Fatalf("failed to hash password: %v", err)
	}

	u := &models.User{
		ID:                 userID,
		Email:              email,
		FirstName:          &first,
		LastName:           &last,
		Role:               role,
		Password:           &hashed,
		MustChangePassword: false,
	}

	_, err = srv.Repo.CreateUser(ctx, u)
	if err != nil {
		t.Fatalf("failed to create test user: %v", err)
	}

	token, err := srv.TokenManager.GenerateToken(userID, email, first+" "+last, role, nil)
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	return userID, email, token
}

// ============================================================================
// 1. Doctor Management: GET /api/dashboard/doctors & POST /api/dashboard/doctors
// ============================================================================

func TestAdmin_DoctorManagement_RosterAndCreation(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	_, _, adminToken := createTestUserWithRole(t, models.RoleAdmin, "AdminPass123!")
	_, _, superAdminToken := createTestUserWithRole(t, models.RoleSuperAdmin, "SuperPass123!")
	_, _, nurseToken := createTestUserWithRole(t, models.RoleNurse, "NursePass123!")
	_, _, patientToken := createTestUserWithRole(t, models.RolePatient, "PatientPass123!")

	// 1. Unauthenticated GET /api/dashboard/doctors -> 401
	req := httptest.NewRequest(http.MethodGet, "/api/dashboard/doctors", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated doctors get, got %d", rr.Code)
	}

	// 2. Unauthorized roles (Nurse, Patient) -> 403
	for _, tok := range []string{nurseToken, patientToken} {
		req = httptest.NewRequest(http.MethodGet, "/api/dashboard/doctors", nil)
		req.Header.Set("Authorization", "Bearer "+tok)
		rr = httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusForbidden {
			t.Errorf("expected 403 for unauthorized role, got %d", rr.Code)
		}
	}

	// 3. SuperAdmin and Admin GET /api/dashboard/doctors -> 200
	for _, tok := range []string{superAdminToken, adminToken} {
		req = httptest.NewRequest(http.MethodGet, "/api/dashboard/doctors", nil)
		req.Header.Set("Authorization", "Bearer "+tok)
		rr = httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusOK {
			t.Errorf("expected 200 for admin get doctors, got %d", rr.Code)
		}
	}

	// 4. Admin creates doctor via POST /api/dashboard/doctors -> 200
	docSuffix := uuid.New().String()[:8]
	docEmail := fmt.Sprintf("dr_%s@test.local", docSuffix)
	docPayload := map[string]any{
		"name":          "Dr. Marcus Brody",
		"email":         docEmail,
		"qualification": "MD Oncology",
		"experience":    12,
		"role":          "DOCTOR",
	}
	body, _ := json.Marshal(docPayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/doctors", bytes.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for doctor creation, got %d: %s", rr.Code, rr.Body.String())
	}

	var createResp struct {
		Message      string `json:"message"`
		Doctor       any    `json:"doctor"`
		TempPassword string `json:"tempPassword"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &createResp); err != nil {
		t.Fatalf("invalid json response: %v", err)
	}

	if createResp.TempPassword == "" {
		t.Errorf("expected tempPassword to be returned")
	}

	// 5. Verify doctor can log in with tempPassword
	loginPayload := map[string]string{
		"identifier": docEmail,
		"password":   createResp.TempPassword,
	}
	lBody, _ := json.Marshal(loginPayload)
	lReq := httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewReader(lBody))
	lReq.Header.Set("Content-Type", "application/json")
	lRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(lRR, lReq)
	if lRR.Code != http.StatusOK {
		t.Fatalf("expected doctor login with temp password to succeed, got %d: %s", lRR.Code, lRR.Body.String())
	}

	// 6. Verify relational consistency in Doctor table
	docInDB, err := srv.Repo.GetDoctorByEmail(context.Background(), docEmail)
	if err != nil || docInDB == nil {
		t.Fatalf("expected doctor to also exist in Doctor table, got err: %v", err)
	}
	if docInDB.Name != "Dr. Marcus Brody" {
		t.Errorf("expected Doctor table name 'Dr. Marcus Brody', got '%s'", docInDB.Name)
	}
	if !docInDB.MustChangePassword {
		t.Errorf("expected mustChangePassword to be true for newly created doctor")
	}

	// 7. Duplicate email creation -> returns 500
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/doctors", bytes.NewReader(body))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusInternalServerError {
		t.Errorf("expected 500 for duplicate email doctor creation, got %d", rr.Code)
	}

	// 8. Missing required fields -> 400
	badBody := []byte(`{"name":"","email":"bad@test.local"}`)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/doctors", bytes.NewReader(badBody))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for missing required doctor fields, got %d", rr.Code)
	}
}

// ============================================================================
// 2. Doctor Password Reset: POST /api/dashboard/doctors/reset-password
// ============================================================================

func TestAdmin_DoctorPasswordReset(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	_, _, adminToken := createTestUserWithRole(t, models.RoleAdmin, "AdminPass123!")
	nurseID, _, nurseToken := createTestUserWithRole(t, models.RoleNurse, "NursePass123!")

	// Create a doctor
	docSuffix := uuid.New().String()[:8]
	docEmail := fmt.Sprintf("dr_reset_%s@test.local", docSuffix)
	docUser := &models.User{
		ID:                 uuid.New().String(),
		Email:              docEmail,
		Role:               models.RoleDoctor,
		MustChangePassword: false,
	}
	docCreated, err := srv.Repo.CreateDoctorAccount(context.Background(), docUser, "Dr. Reset Target", 8)
	if err != nil {
		t.Fatalf("failed to create target doctor: %v", err)
	}

	// 1. Unauthorized caller (Nurse) -> 403
	resetPayload := map[string]string{"doctorId": docCreated.ID}
	rBody, _ := json.Marshal(resetPayload)
	req := httptest.NewRequest(http.MethodPost, "/api/dashboard/doctors/reset-password", bytes.NewReader(rBody))
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for nurse resetting doctor password, got %d", rr.Code)
	}

	// 2. Missing doctor ID -> 400
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/doctors/reset-password", bytes.NewReader([]byte(`{"doctorId":""}`)))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty doctorId, got %d", rr.Code)
	}

	// 3. Reset password on non-doctor account (Nurse ID) -> 400 (Cannot target arbitrary accounts)
	badTargetPayload := map[string]string{"doctorId": nurseID}
	btBody, _ := json.Marshal(badTargetPayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/doctors/reset-password", bytes.NewReader(btBody))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 when attempting to reset non-doctor account, got %d", rr.Code)
	}

	// 4. Non-existent doctor ID -> 404
	fakePayload := map[string]string{"doctorId": uuid.New().String()}
	fBody, _ := json.Marshal(fakePayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/doctors/reset-password", bytes.NewReader(fBody))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNotFound {
		t.Errorf("expected 404 for non-existent doctor ID, got %d", rr.Code)
	}

	// 5. Successful reset by Admin -> 200
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/doctors/reset-password", bytes.NewReader(rBody))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for successful password reset, got %d: %s", rr.Code, rr.Body.String())
	}

	var resetResp struct {
		Message      string `json:"message"`
		TempPassword string `json:"tempPassword"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &resetResp); err != nil {
		t.Fatalf("invalid json response: %v", err)
	}
	if resetResp.TempPassword == "" {
		t.Fatalf("expected tempPassword in reset response")
	}

	// 6. Verify doctor can now log in with the new temporary password
	lPayload := map[string]string{
		"identifier": docEmail,
		"password":   resetResp.TempPassword,
	}
	lBody, _ := json.Marshal(lPayload)
	lReq := httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewReader(lBody))
	lReq.Header.Set("Content-Type", "application/json")
	lRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(lRR, lReq)
	if lRR.Code != http.StatusOK {
		t.Fatalf("expected doctor login with new temp password to succeed, got %d: %s", lRR.Code, lRR.Body.String())
	}
}

// ============================================================================
// 3. User Management: GET /api/dashboard/users & POST /api/dashboard/users
// ============================================================================

func TestAdmin_UserManagement(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	_, _, superAdminToken := createTestUserWithRole(t, models.RoleSuperAdmin, "SuperAdmin123!")
	_, _, adminToken := createTestUserWithRole(t, models.RoleAdmin, "AdminPass123!")
	_, _, nurseToken := createTestUserWithRole(t, models.RoleNurse, "NursePass123!")

	// 1. GET /api/dashboard/users unauthorized for nurse -> 403
	req := httptest.NewRequest(http.MethodGet, "/api/dashboard/users", nil)
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for nurse accessing dashboard users, got %d", rr.Code)
	}

	// 2. GET /api/dashboard/users forbidden for ordinary admin -> 403
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard/users", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for admin accessing dashboard users, got %d", rr.Code)
	}

	// 3. POST /api/dashboard/users forbidden for ordinary admin -> 403
	testPayload := map[string]any{"firstName": "Valid", "lastName": "User", "email": "admin_create_test@test.local", "password": "password123", "role": "NURSE"}
	b, _ := json.Marshal(testPayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users", bytes.NewReader(b))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for admin creating staff user, got %d", rr.Code)
	}

	// 4. GET /api/dashboard/users authorized for superadmin -> 200
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard/users", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for superadmin accessing dashboard users, got %d", rr.Code)
	}

	// Ensure passwords are never present in the response
	respStr := rr.Body.String()
	if strings.Contains(respStr, "password") || strings.Contains(respStr, "$argon2") {
		t.Errorf("security invariant violated: password hash disclosed in GET /api/dashboard/users")
	}

	// 5. POST /api/dashboard/users validation errors
	testCases := []struct {
		name    string
		payload map[string]any
	}{
		{"Short first name", map[string]any{"firstName": "A", "lastName": "Valid", "email": "a@test.com", "password": "password123", "role": "NURSE"}},
		{"Short last name", map[string]any{"firstName": "Valid", "lastName": "B", "email": "b@test.com", "password": "password123", "role": "NURSE"}},
		{"Invalid email", map[string]any{"firstName": "Valid", "lastName": "User", "email": "invalid-email", "password": "password123", "role": "NURSE"}},
		{"Short password", map[string]any{"firstName": "Valid", "lastName": "User", "email": "valid@test.com", "password": "123", "role": "NURSE"}},
		{"Invalid role", map[string]any{"firstName": "Valid", "lastName": "User", "email": "valid@test.com", "password": "password123", "role": "SUPERADMIN"}},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			b, _ := json.Marshal(tc.payload)
			r := httptest.NewRequest(http.MethodPost, "/api/dashboard/users", bytes.NewReader(b))
			r.Header.Set("Authorization", "Bearer "+superAdminToken)
			r.Header.Set("Content-Type", "application/json")
			w := httptest.NewRecorder()
			srv.Router.ServeHTTP(w, r)
			if w.Code != http.StatusBadRequest {
				t.Errorf("expected 400 for %s, got %d", tc.name, w.Code)
			}
		})
	}

	// 6. Successful creation of staff user (NURSE) by superadmin
	staffEmail := fmt.Sprintf("nurse_%s@test.local", uuid.New().String()[:8])
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "User" WHERE email = $1`, staffEmail)
	})
	validPayload := map[string]any{
		"firstName":  "Florence",
		"lastName":   "Nightingale",
		"email":      staffEmail,
		"password":   "NurseSecure123!",
		"role":       "NURSE",
		"experience": 5,
	}
	b, _ = json.Marshal(validPayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users", bytes.NewReader(b))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for staff creation by superadmin, got %d: %s", rr.Code, rr.Body.String())
	}

	// Verify newly created staff can log in
	lPayload := map[string]string{
		"identifier": staffEmail,
		"password":   "NurseSecure123!",
	}
	lBody, _ := json.Marshal(lPayload)
	lReq := httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewReader(lBody))
	lReq.Header.Set("Content-Type", "application/json")
	lRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(lRR, lReq)
	if lRR.Code != http.StatusOK {
		t.Fatalf("expected new nurse to log in successfully, got %d: %s", lRR.Code, lRR.Body.String())
	}
}

// ============================================================================
// 4. Dashboard Data Proxy: GET /api/dashboard-data
// ============================================================================

type mockSakhiClient struct {
	shouldFail bool
	resp       *sakhi.DashboardResponse
}

func (m *mockSakhiClient) FetchDashboardData(ctx context.Context) (*sakhi.DashboardResponse, error) {
	if m.shouldFail {
		return nil, fmt.Errorf("upstream Sakhi Care API 502 bad gateway")
	}
	return m.resp, nil
}

func TestAdmin_DashboardDataProxy(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	_, _, superAdminToken := createTestUserWithRole(t, models.RoleSuperAdmin, "SuperAdmin123!")
	_, _, nurseToken := createTestUserWithRole(t, models.RoleNurse, "NursePass123!")

	// 1. Role enforcement: Nurse -> 403
	req := httptest.NewRequest(http.MethodGet, "/api/dashboard-data", nil)
	req.Header.Set("Authorization", "Bearer "+nurseToken)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for non-superadmin accessing dashboard-data, got %d", rr.Code)
	}

	// 2. Successful proxy response via mock
	mockResp := &sakhi.DashboardResponse{
		Status: "success",
		Data: sakhi.DashboardData{
			Users: []sakhi.SakhiUser{
				{
					ID:       "sakhi-usr-1",
					FullName: "Elena Gilbert",
					Email:    "elena@sakhi.test",
					Role:     "PATIENT",
				},
			},
			CalculatorData: []sakhi.SakhiCalculatorData{
				{
					ID:     "calc-1",
					UserID: "sakhi-usr-1",
					Type:   "cervical_screening",
				},
			},
		},
	}

	originalClient := srv.SakhiClient
	srv.SakhiClient = &mockSakhiClient{shouldFail: false, resp: mockResp}
	defer func() { srv.SakhiClient = originalClient }()

	req = httptest.NewRequest(http.MethodGet, "/api/dashboard-data", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for dashboard-data proxy, got %d: %s", rr.Code, rr.Body.String())
	}

	var parsedResp sakhi.DashboardResponse
	if err := json.Unmarshal(rr.Body.Bytes(), &parsedResp); err != nil {
		t.Fatalf("invalid json response from dashboard-data: %v", err)
	}
	if parsedResp.Status != "success" || len(parsedResp.Data.Users) != 1 {
		t.Errorf("expected 1 user with status success, got %+v", parsedResp)
	}

	// 3. Upstream failure returns sanitized 502/503 without fabricating data or leaking internals
	srv.SakhiClient = &mockSakhiClient{shouldFail: true}
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard-data", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusBadGateway && rr.Code != http.StatusServiceUnavailable && rr.Code != http.StatusInternalServerError {
		t.Errorf("expected 502, 503, or 500 when upstream Sakhi Care fails, got %d", rr.Code)
	}
	if !strings.Contains(rr.Body.String(), "error") {
		t.Errorf("expected error JSON envelope on upstream failure, got %s", rr.Body.String())
	}
}

// ============================================================================
// 5. Users List & Stub: GET /api/users & POST /api/users (SuperAdmin Only)
// ============================================================================

func TestAdmin_UsersListAndStub(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	_, _, userToken := createTestUserWithRole(t, models.RoleUser, "UserPass123!")
	_, _, adminToken := createTestUserWithRole(t, models.RoleAdmin, "AdminPass123!")
	_, _, superAdminToken := createTestUserWithRole(t, models.RoleSuperAdmin, "SuperPass123!")

	// 1. Unauthenticated GET /api/users -> 401
	req := httptest.NewRequest(http.MethodGet, "/api/users", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated GET /api/users, got %d", rr.Code)
	}

	// 2. Non-superadmin (USER, ADMIN) -> 403 Forbidden
	for _, tok := range []string{userToken, adminToken} {
		req = httptest.NewRequest(http.MethodGet, "/api/users", nil)
		req.Header.Set("Authorization", "Bearer "+tok)
		rr = httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusForbidden {
			t.Errorf("expected 403 for non-superadmin GET /api/users, got %d", rr.Code)
		}
	}

	// 3. SuperAdmin GET /api/users -> 200
	req = httptest.NewRequest(http.MethodGet, "/api/users", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for superadmin GET /api/users, got %d", rr.Code)
	}

	// Sensitive field exclusion invariant
	respStr := rr.Body.String()
	if strings.Contains(respStr, "password") || strings.Contains(respStr, "$argon2") {
		t.Errorf("security invariant violated: password hash disclosed in GET /api/users")
	}

	// 4. Non-superadmin POST /api/users -> 403 Forbidden
	req = httptest.NewRequest(http.MethodPost, "/api/users", bytes.NewReader([]byte(`{"sync":true}`)))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for admin POST /api/users stub, got %d", rr.Code)
	}

	// 5. SuperAdmin POST /api/users -> 200 stub response
	req = httptest.NewRequest(http.MethodPost, "/api/users", bytes.NewReader([]byte(`{"sync":true}`)))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for superadmin POST /api/users stub, got %d", rr.Code)
	}

	var stubResp map[string]string
	_ = json.Unmarshal(rr.Body.Bytes(), &stubResp)
	if stubResp["message"] != "Not implemented yet" {
		t.Errorf("expected exact stub message 'Not implemented yet', got '%s'", stubResp["message"])
	}
}

// ============================================================================
// 6. Public User Registration: POST /api/user/registration
// ============================================================================

func TestAdmin_PublicUserRegistration(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	email := fmt.Sprintf("pubreg_%s@test.local", uuid.New().String()[:8])
	payload := map[string]string{
		"firstName": "Oliver",
		"lastName":  "Queen",
		"email":     email,
		"password":  "StarCity2026!",
	}

	body, _ := json.Marshal(payload)
	req := httptest.NewRequest(http.MethodPost, "/api/user/registration", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusCreated {
		t.Fatalf("expected 201 for user registration, got %d: %s", rr.Code, rr.Body.String())
	}

	var regResp struct {
		Message string `json:"message"`
		User    struct {
			ID    string `json:"id"`
			Email string `json:"email"`
		} `json:"user"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &regResp); err != nil {
		t.Fatalf("invalid json registration response: %v", err)
	}
	if regResp.Message != "Registration successful" || regResp.User.Email != email {
		t.Errorf("unexpected registration response: %+v", regResp)
	}

	// Verify user can log in immediately
	lPayload := map[string]string{"identifier": email, "password": "StarCity2026!"}
	lBody, _ := json.Marshal(lPayload)
	lReq := httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewReader(lBody))
	lReq.Header.Set("Content-Type", "application/json")
	lRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(lRR, lReq)
	if lRR.Code != http.StatusOK {
		t.Fatalf("expected registered user to log in successfully, got %d: %s", lRR.Code, lRR.Body.String())
	}

	// Duplicate registration attempt -> 400
	req = httptest.NewRequest(http.MethodPost, "/api/user/registration", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for duplicate user registration, got %d", rr.Code)
	}

	// Missing fields -> 400
	badReq := httptest.NewRequest(http.MethodPost, "/api/user/registration", bytes.NewReader([]byte(`{"email":"incomplete@test.com"}`)))
	badReq.Header.Set("Content-Type", "application/json")
	badRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(badRR, badReq)
	if badRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for missing fields in user registration, got %d", badRR.Code)
	}
}

// ============================================================================
// 7. Auth Change Password: POST /api/auth/change-password
// ============================================================================

func TestAdmin_AuthChangePassword(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	_, userEmail, userToken := createTestUserWithRole(t, models.RoleUser, "OldPassword123!")

	// 1. Unauthenticated -> 401
	req := httptest.NewRequest(http.MethodPost, "/api/auth/change-password", bytes.NewReader([]byte(`{"password":"NewPassword123!"}`)))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated change-password, got %d", rr.Code)
	}

	// 2. Password too short (< 8 chars) -> 400
	shortBody := []byte(`{"password":"short"}`)
	req = httptest.NewRequest(http.MethodPost, "/api/auth/change-password", bytes.NewReader(shortBody))
	req.Header.Set("Authorization", "Bearer "+userToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for short password, got %d", rr.Code)
	}

	// 3. Successful change password -> 200
	validBody := []byte(`{"password":"BrandNewPassword2026!"}`)
	req = httptest.NewRequest(http.MethodPost, "/api/auth/change-password", bytes.NewReader(validBody))
	req.Header.Set("Authorization", "Bearer "+userToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid password update, got %d: %s", rr.Code, rr.Body.String())
	}

	// 4. Verify old password fails to log in
	oldLogin := map[string]string{"identifier": userEmail, "password": "OldPassword123!"}
	olBody, _ := json.Marshal(oldLogin)
	olReq := httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewReader(olBody))
	olReq.Header.Set("Content-Type", "application/json")
	olRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(olRR, olReq)
	if olRR.Code != http.StatusUnauthorized {
		t.Errorf("expected old password to fail, got %d", olRR.Code)
	}

	// 5. Verify new password succeeds
	newLogin := map[string]string{"identifier": userEmail, "password": "BrandNewPassword2026!"}
	nlBody, _ := json.Marshal(newLogin)
	nlReq := httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewReader(nlBody))
	nlReq.Header.Set("Content-Type", "application/json")
	nlRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(nlRR, nlReq)
	if nlRR.Code != http.StatusOK {
		t.Fatalf("expected new password login to succeed, got %d", nlRR.Code)
	}
}

// ============================================================================
// 8. Auth Server Actions: logout and getUserRole
// ============================================================================

func TestAdmin_LogoutAndGetUserRoleActions(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	// 1. logout action clears healcancer_session cookie
	req := httptest.NewRequest(http.MethodPost, "/api/actions/auth/logout?redirectTo=/custom/login", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for logout action, got %d", rr.Code)
	}

	cookies := rr.Result().Cookies()
	var sessionCookie *http.Cookie
	for _, c := range cookies {
		if c.Name == "healcancer_session" {
			sessionCookie = c
			break
		}
	}
	if sessionCookie == nil {
		t.Fatalf("expected healcancer_session cookie in logout response")
	}
	if sessionCookie.MaxAge >= 0 {
		t.Errorf("expected negative MaxAge to invalidate cookie, got %d", sessionCookie.MaxAge)
	}

	// Also verify /api/auth/logout alias
	reqAlias := httptest.NewRequest(http.MethodPost, "/api/auth/logout", nil)
	rrAlias := httptest.NewRecorder()
	srv.Router.ServeHTTP(rrAlias, reqAlias)
	if rrAlias.Code != http.StatusOK {
		t.Errorf("expected 200 for /api/auth/logout alias, got %d", rrAlias.Code)
	}

	// 2. getUserRole action returns correct role for users
	_, docEmail, _ := createTestUserWithRole(t, models.RoleDoctor, "Pass123!")
	_, nurseEmail, _ := createTestUserWithRole(t, models.RoleNurse, "Pass123!")

	roleCases := []struct {
		email        string
		expectedRole any
	}{
		{docEmail, "DOCTOR"},
		{nurseEmail, "NURSE"},
		{"nonexistent_user_role@test.local", nil},
	}

	for _, rc := range roleCases {
		t.Run("Lookup_"+rc.email, func(t *testing.T) {
			b, _ := json.Marshal(map[string]string{"email": rc.email})
			r := httptest.NewRequest(http.MethodPost, "/api/actions/auth/get-user-role", bytes.NewReader(b))
			r.Header.Set("Content-Type", "application/json")
			w := httptest.NewRecorder()
			srv.Router.ServeHTTP(w, r)

			if w.Code != http.StatusOK {
				t.Fatalf("expected 200 for getUserRole, got %d: %s", w.Code, w.Body.String())
			}

			var resp struct {
				Role *string `json:"role"`
			}
			if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
				t.Fatalf("invalid json: %v", err)
			}

			if rc.expectedRole == nil {
				if resp.Role != nil {
					t.Errorf("expected nil role for nonexistent user, got %v", *resp.Role)
				}
			} else {
				if resp.Role == nil || *resp.Role != rc.expectedRole.(string) {
					t.Errorf("expected role %v, got %v", rc.expectedRole, resp.Role)
				}
			}
		})
	}

	// 3. getUserRole query parameter and form handling
	getReq := httptest.NewRequest(http.MethodGet, "/api/actions/auth/get-user-role?email="+docEmail, nil)
	getRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(getRR, getReq)
	if getRR.Code != http.StatusOK {
		t.Errorf("expected 200 for GET getUserRole with query param, got %d", getRR.Code)
	}

	// 4. Missing email -> 400
	emptyReq := httptest.NewRequest(http.MethodPost, "/api/actions/auth/get-user-role", bytes.NewReader([]byte(`{"email":""}`)))
	emptyReq.Header.Set("Content-Type", "application/json")
	emptyRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(emptyRR, emptyReq)
	if emptyRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty email in getUserRole, got %d", emptyRR.Code)
	}
}

func TestDashboardContactsAndStatsEndpoints(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		t.Fatal("test server not initialized")
	}

	ctx := context.Background()
	suffix := uuid.New().String()[:8]
	adminEmail := fmt.Sprintf("admin_contacts_%s@test.local", suffix)
	adminID := uuid.New().String()
	patientEmail := fmt.Sprintf("patient_contacts_%s@test.local", suffix)
	patientID := uuid.New().String()

	adminToken, err := srv.TokenManager.GenerateToken(adminID, adminEmail, "Admin User", models.RoleAdmin, nil)
	if err != nil {
		t.Fatalf("failed to generate admin token: %v", err)
	}

	patientToken, err := srv.TokenManager.GenerateToken(patientID, patientEmail, "Patient User", models.RolePatient, nil)
	if err != nil {
		t.Fatalf("failed to generate patient token: %v", err)
	}

	// Seed synthetic contact inquiry
	testPhone := "+919876543210"
	testEmail := fmt.Sprintf("inquiry_%s@test.local", suffix)
	testWhoFor := "Self"
	testMsg := "Testing admin dashboard contacts retrieval"
	ci, err := srv.Repo.CreateContactInquiry(ctx, &models.ContactInquiry{
		FullName: "Synthetic Admin Tester",
		Email:    &testEmail,
		WhoFor:   &testWhoFor,
		Message:  &testMsg,
		Phone:    &testPhone,
		Agree:    true,
		Status:   "pending",
	})
	if err != nil {
		t.Fatalf("failed to seed contact inquiry: %v", err)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "ContactInquiry" WHERE "id" = $1`, ci.ID)
	})

	// 1. GET /api/dashboard/contacts - Unauthenticated -> 401
	req := httptest.NewRequest(http.MethodGet, "/api/dashboard/contacts", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated GET /api/dashboard/contacts, got %d", rr.Code)
	}

	// 2. GET /api/dashboard/contacts - Non-admin (Patient) -> 403
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard/contacts", nil)
	req.Header.Set("Authorization", "Bearer "+patientToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for patient GET /api/dashboard/contacts, got %d", rr.Code)
	}

	// 3. GET /api/dashboard/contacts - Admin -> 200 with list
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard/contacts", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for admin GET /api/dashboard/contacts, got %d: %s", rr.Code, rr.Body.String())
	}
	var inquiries []map[string]any
	if err := json.Unmarshal(rr.Body.Bytes(), &inquiries); err != nil {
		t.Fatalf("failed to decode contacts JSON: %v", err)
	}
	if len(inquiries) == 0 {
		t.Errorf("expected at least 1 contact inquiry in response")
	}

	// 4. GET /api/dashboard/stats - Unauthenticated -> 401
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard/stats", nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated GET /api/dashboard/stats, got %d", rr.Code)
	}

	// 5. GET /api/dashboard/stats - Admin -> 200 with counts
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard/stats", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for admin GET /api/dashboard/stats, got %d: %s", rr.Code, rr.Body.String())
	}
	var stats map[string]any
	if err := json.Unmarshal(rr.Body.Bytes(), &stats); err != nil {
		t.Fatalf("failed to decode stats JSON: %v", err)
	}
	if _, ok := stats["userCount"]; !ok {
		t.Errorf("expected 'userCount' in stats response")
	}
	if _, ok := stats["recordCount"]; !ok {
		t.Errorf("expected 'recordCount' in stats response")
	}
	if _, ok := stats["inquiryCount"]; !ok {
		t.Errorf("expected 'inquiryCount' in stats response")
	}
}

func TestAdmin_UserRoleManagementAndDashboardData(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		t.Fatal("test server not initialized")
	}

	ctx := context.Background()
	suffix := uuid.New().String()[:8]
	_, _, adminToken := createTestUserWithRole(t, models.RoleAdmin, "AdminPass123!")
	_, _, superAdminToken := createTestUserWithRole(t, models.RoleSuperAdmin, "SuperPass123!")
	_, _, doctorToken := createTestUserWithRole(t, models.RoleDoctor, "DoctorPass123!")
	targetUserID, _, _ := createTestUserWithRole(t, models.RolePending, "PendingPass123!")
	otherSuperAdminID, _, _ := createTestUserWithRole(t, models.RoleSuperAdmin, "SuperPass999!")

	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "User" WHERE "id" IN ($1, $2)`, targetUserID, otherSuperAdminID)
	})

	// 1. Unauthenticated PATCH /api/dashboard/users/{id}/role -> 401
	payload := map[string]string{"role": "ADMIN"}
	body, _ := json.Marshal(payload)
	req := httptest.NewRequest(http.MethodPatch, "/api/dashboard/users/"+targetUserID+"/role", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated role update, got %d", rr.Code)
	}

	// 2. Non-superadmin (ADMIN, DOCTOR) -> 403 Forbidden
	for _, tok := range []string{adminToken, doctorToken} {
		req = httptest.NewRequest(http.MethodPatch, "/api/dashboard/users/"+targetUserID+"/role", bytes.NewReader(body))
		req.Header.Set("Authorization", "Bearer "+tok)
		req.Header.Set("Content-Type", "application/json")
		rr = httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusForbidden {
			t.Errorf("expected 403 for non-superadmin role update, got %d", rr.Code)
		}
	}

	// 3. SuperAdmin promotes PENDING user to ADMIN via POST /api/dashboard/users/role -> 200 OK
	postPayload := map[string]string{"userId": targetUserID, "role": "ADMIN"}
	postBody, _ := json.Marshal(postPayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users/role", bytes.NewReader(postBody))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid role promotion, got %d: %s", rr.Code, rr.Body.String())
	}
	var res map[string]any
	_ = json.Unmarshal(rr.Body.Bytes(), &res)
	userData, ok := res["user"].(map[string]any)
	if !ok || userData["role"] != "ADMIN" {
		t.Errorf("expected role to be ADMIN, got %v", res)
	}

	// 4. SuperAdmin revokes ADMIN back to PENDING via PATCH /api/dashboard/users/{id}/role -> 200 OK
	patchPayload := map[string]string{"role": "PENDING"}
	patchBody, _ := json.Marshal(patchPayload)
	req = httptest.NewRequest(http.MethodPatch, "/api/dashboard/users/"+targetUserID+"/role", bytes.NewReader(patchBody))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid role revocation, got %d: %s", rr.Code, rr.Body.String())
	}

	// 5. Forbidden: Attempting to assign SUPERADMIN role -> 400 Bad Request
	elevatePayload := map[string]string{"userId": targetUserID, "role": "SUPERADMIN"}
	elevateBody, _ := json.Marshal(elevatePayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users/role", bytes.NewReader(elevateBody))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for forbidden escalation to SUPERADMIN, got %d", rr.Code)
	}

	// 6. Forbidden: Attempting to modify existing SUPERADMIN role -> 400 Bad Request
	modifySuperPayload := map[string]string{"userId": otherSuperAdminID, "role": "ADMIN"}
	modifySuperBody, _ := json.Marshal(modifySuperPayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users/role", bytes.NewReader(modifySuperBody))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 when attempting to modify superadmin account, got %d", rr.Code)
	}

	// 7. Non-existent user -> 404 Not Found
	nonExistentPayload := map[string]string{"userId": uuid.New().String(), "role": "ADMIN"}
	nonExistentBody, _ := json.Marshal(nonExistentPayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users/role", bytes.NewReader(nonExistentBody))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNotFound {
		t.Errorf("expected 404 for non-existent user, got %d", rr.Code)
	}

	// 8. Invalid role string -> 400 Bad Request
	invalidRolePayload := map[string]string{"userId": targetUserID, "role": "HACKER_KING"}
	invalidRoleBody, _ := json.Marshal(invalidRolePayload)
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users/role", bytes.NewReader(invalidRoleBody))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for invalid role string, got %d", rr.Code)
	}

	// 9. GET /api/dashboard/users authorization (SuperAdmin Only)
	// 9a. Unauthenticated -> 401
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard/users", nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated GET /api/dashboard/users, got %d", rr.Code)
	}

	// 9b. Non-superadmin (ADMIN, DOCTOR) -> 403 Forbidden
	for _, tok := range []string{adminToken, doctorToken} {
		req = httptest.NewRequest(http.MethodGet, "/api/dashboard/users", nil)
		req.Header.Set("Authorization", "Bearer "+tok)
		rr = httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusForbidden {
			t.Errorf("expected 403 for non-superadmin GET /api/dashboard/users, got %d", rr.Code)
		}
	}

	// 9c. SuperAdmin -> 200 OK
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard/users", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for superadmin GET /api/dashboard/users, got %d", rr.Code)
	}

	// 10. POST /api/dashboard/users (Staff Creation) authorization
	newStaffPayload := map[string]any{
		"firstName":     "Synthetic",
		"lastName":      "Staff",
		"email":         fmt.Sprintf("staff_auth_%s@test.local", suffix),
		"password":      "SyntheticPass123!",
		"role":          "NURSE",
		"qualification": "B.Sc",
		"experience":    3,
	}
	staffBody, _ := json.Marshal(newStaffPayload)

	// 10a. Unauthenticated -> 401
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users", bytes.NewReader(staffBody))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated POST /api/dashboard/users, got %d", rr.Code)
	}

	// 10b. Non-superadmin (ADMIN) -> 403 Forbidden
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users", bytes.NewReader(staffBody))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for admin POST /api/dashboard/users, got %d", rr.Code)
	}

	// 10c. SuperAdmin creates staff -> 200 OK
	req = httptest.NewRequest(http.MethodPost, "/api/dashboard/users", bytes.NewReader(staffBody))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for superadmin staff creation, got %d: %s", rr.Code, rr.Body.String())
	}
	var createdStaffRes map[string]any
	_ = json.Unmarshal(rr.Body.Bytes(), &createdStaffRes)
	if staffData, ok := createdStaffRes["user"].(map[string]any); ok {
		if sID, ok := staffData["id"].(string); ok && sID != "" {
			t.Cleanup(func() {
				_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "User" WHERE "id" = $1`, sID)
			})
		}
	}

	// 11. Aliases /api/users & /api/v1/users authorization (SuperAdmin Only)
	for _, path := range []string{"/api/users", "/api/v1/users"} {
		// 11a. Admin -> 403
		req = httptest.NewRequest(http.MethodGet, path, nil)
		req.Header.Set("Authorization", "Bearer "+adminToken)
		rr = httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusForbidden {
			t.Errorf("expected 403 for admin %s, got %d", path, rr.Code)
		}

		// 11b. SuperAdmin -> 200
		req = httptest.NewRequest(http.MethodGet, path, nil)
		req.Header.Set("Authorization", "Bearer "+superAdminToken)
		rr = httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusOK {
			t.Errorf("expected 200 for superadmin %s, got %d", path, rr.Code)
		}
	}

	// 12. GET /api/dashboard-data authorization & behavior
	// 12a. Unauthenticated -> 401
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard-data", nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated GET /api/dashboard-data, got %d", rr.Code)
	}

	// 12b. Admin (not superadmin) -> 403 Forbidden
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard-data", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for admin GET /api/dashboard-data, got %d", rr.Code)
	}

	// 12c. SuperAdmin with controlled synthetic mock -> 200 OK with schema
	origSakhi := srv.SakhiClient
	srv.SakhiClient = &mockSakhiClient{
		shouldFail: false,
		resp: &sakhi.DashboardResponse{
			Status: "success",
			Data: sakhi.DashboardData{
				Users: []sakhi.SakhiUser{
					{
						ID:       "synthetic_usr_01",
						FullName: "Synthetic Test Patient",
						Email:    "syn.patient@test.local",
						Role:     "PATIENT",
					},
				},
				CalculatorData: []sakhi.SakhiCalculatorData{
					{
						ID:     "synthetic_calc_01",
						UserID: "synthetic_usr_01",
						Type:   "cervical_screening",
					},
				},
			},
		},
	}
	defer func() { srv.SakhiClient = origSakhi }()

	req = httptest.NewRequest(http.MethodGet, "/api/dashboard-data", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for superadmin GET /api/dashboard-data with mock, got %d", rr.Code)
	}
	var sakhiRes sakhi.DashboardResponse
	if err := json.Unmarshal(rr.Body.Bytes(), &sakhiRes); err != nil {
		t.Errorf("failed to parse dashboard-data JSON: %v", err)
	}
	if sakhiRes.Status != "success" || len(sakhiRes.Data.Users) != 1 {
		t.Errorf("expected success status and 1 user, got %+v", sakhiRes)
	}

	// 12d. SuperAdmin with dependency failure -> sanitized 502/503 without leaking internals
	srv.SakhiClient = &mockSakhiClient{
		shouldFail: true,
	}
	req = httptest.NewRequest(http.MethodGet, "/api/dashboard-data", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadGateway && rr.Code != http.StatusServiceUnavailable {
		t.Errorf("expected 502 or 503 on upstream dependency failure, got %d", rr.Code)
	}
	var errEnvelope map[string]string
	if err := json.Unmarshal(rr.Body.Bytes(), &errEnvelope); err != nil {
		t.Errorf("failed to parse error response JSON: %v", err)
	}
	if errEnvelope["status"] != "error" {
		t.Errorf("expected status 'error' in failure envelope, got %v", errEnvelope)
	}
	// Verify no internal environment variable names or credentials leaked
	if strings.Contains(rr.Body.String(), "SAKHI_") || strings.Contains(rr.Body.String(), "PASSWORD") {
		t.Errorf("sanitization failed: internal variable or credentials leaked in error response: %s", rr.Body.String())
	}
}

