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
	"golang.org/x/crypto/bcrypt"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/server"
)

func TestBatch4_PatientRegistration(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	uniqueSuffix := uuid.New().String()[:8]
	testEmail := fmt.Sprintf("reg_%s@test.local", uniqueSuffix)
	testPhone := fmt.Sprintf("+9198%s", uniqueSuffix[:8])

	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Patient" WHERE "email" = $1 OR "phone" = $2`, testEmail, testPhone)
	})

	// 1. Validation error: password < 6 chars -> 400 Bad Request
	body := fmt.Sprintf(`{"fullName":"John Doe","email":"%s","password":"123","confirmPassword":"123"}`, testEmail)
	req := httptest.NewRequest(http.MethodPost, "/api/patient/registration", bytes.NewBufferString(body))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for short password, got %d: %s", rr.Code, rr.Body.String())
	}

	// 2. Validation error: passwords do not match -> 400 Bad Request
	body = fmt.Sprintf(`{"fullName":"John Doe","email":"%s","password":"password123","confirmPassword":"password456"}`, testEmail)
	req = httptest.NewRequest(http.MethodPost, "/api/patient/registration", bytes.NewBufferString(body))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for mismatched passwords, got %d", rr.Code)
	}

	// 3. Validation error: neither email nor phone provided -> 400 Bad Request
	body = `{"fullName":"John Doe","password":"password123","confirmPassword":"password123"}`
	req = httptest.NewRequest(http.MethodPost, "/api/patient/registration", bytes.NewBufferString(body))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 when missing both email and phone, got %d", rr.Code)
	}

	// 4. Valid Registration with email -> 201 Created
	body = fmt.Sprintf(`{"fullName":"John Doe","email":"%s","password":"password123","confirmPassword":"password123"}`, testEmail)
	req = httptest.NewRequest(http.MethodPost, "/api/patient/registration", bytes.NewBufferString(body))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusCreated {
		t.Fatalf("expected 201 for valid registration, got %d: %s", rr.Code, rr.Body.String())
	}

	var regResp struct {
		Message   string `json:"message"`
		PatientID string `json:"patientId"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &regResp)
	if !strings.HasPrefix(regResp.PatientID, "HCS-") || len(regResp.PatientID) != 12 {
		t.Errorf("expected patientId format HCS-XXXXXXXX (12 chars), got %s", regResp.PatientID)
	}

	// 5. Database verification: password stored as valid bcrypt hash, never plain text
	var storedHash string
	err := srv.DB.Pool.QueryRow(context.Background(), `SELECT "password" FROM "Patient" WHERE "email" = $1`, testEmail).Scan(&storedHash)
	if err != nil {
		t.Fatalf("failed to query stored patient password: %v", err)
	}
	if storedHash == "password123" {
		t.Fatalf("SECURITY VIOLATION: password stored in plain text!")
	}
	if err := bcrypt.CompareHashAndPassword([]byte(storedHash), []byte("password123")); err != nil {
		t.Errorf("stored hash does not match bcrypt verifier: %v", err)
	}

	// 6. Duplicate registration with same email -> 400 Bad Request
	req = httptest.NewRequest(http.MethodPost, "/api/patient/registration", bytes.NewBufferString(body))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for duplicate email, got %d", rr.Code)
	}
	if !strings.Contains(rr.Body.String(), "Email is already registered") {
		t.Errorf("expected 'Email is already registered' error message, got: %s", rr.Body.String())
	}

	// 7. Valid Registration with phone -> 201 Created
	bodyPhone := fmt.Sprintf(`{"fullName":"Jane Doe","phone":"%s","password":"password123","confirmPassword":"password123"}`, testPhone)
	req = httptest.NewRequest(http.MethodPost, "/api/patient/registration", bytes.NewBufferString(bodyPhone))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusCreated {
		t.Fatalf("expected 201 for valid phone registration, got %d: %s", rr.Code, rr.Body.String())
	}

	// 8. Duplicate registration with same phone -> 400 Bad Request
	req = httptest.NewRequest(http.MethodPost, "/api/patient/registration", bytes.NewBufferString(bodyPhone))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for duplicate phone, got %d", rr.Code)
	}
	if !strings.Contains(rr.Body.String(), "Phone number is already registered") {
		t.Errorf("expected 'Phone number is already registered' error message, got: %s", rr.Body.String())
	}
}

func TestBatch4_ExternalRegistration(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	phone := fmt.Sprintf("+9177%s", uuid.New().String()[:8])
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Patient" WHERE "phone" = $1`, phone)
	})

	validSecret := "test_partner_secret_healcancer_2026_local_key"

	// 1. Fail-closed test: If partner secret is not configured on the server, reject all attempts
	origSecret := srv.Config.PatientPartnerSecret
	srv.Config.PatientPartnerSecret = "" // simulate unconfigured server
	req := httptest.NewRequest(http.MethodPost, "/api/patient/external-registration", bytes.NewBufferString(`{"name":"Alex","phone":"+917711223344"}`))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Partner-Secret", validSecret)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("SECURITY DEFECT: expected 401 when partner secret is unconfigured (fail-closed), got %d: %s", rr.Code, rr.Body.String())
	}
	srv.Config.PatientPartnerSecret = origSecret // restore configured secret

	// 2. Missing X-Partner-Secret header -> 401 Unauthorized
	req = httptest.NewRequest(http.MethodPost, "/api/patient/external-registration", bytes.NewBufferString(fmt.Sprintf(`{"name":"Alex Smith","phone":"%s"}`, phone)))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("SECURITY DEFECT: expected 401 for missing X-Partner-Secret, got %d", rr.Code)
	}

	// Verify in DB that patient was NOT created and no OTP was generated
	var count int
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM "Patient" WHERE "phone" = $1`, phone).Scan(&count)
	if count != 0 {
		t.Fatalf("SECURITY VIOLATION: Patient was created despite missing partner secret!")
	}

	// 3. Invalid X-Partner-Secret header -> 401 Unauthorized
	req = httptest.NewRequest(http.MethodPost, "/api/patient/external-registration", bytes.NewBufferString(fmt.Sprintf(`{"name":"Alex Smith","phone":"%s"}`, phone)))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Partner-Secret", "incorrect_secret_attempt")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("SECURITY DEFECT: expected 401 for incorrect X-Partner-Secret, got %d", rr.Code)
	}

	// Verify in DB that patient was NOT created
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM "Patient" WHERE "phone" = $1`, phone).Scan(&count)
	if count != 0 {
		t.Fatalf("SECURITY VIOLATION: Patient was created despite invalid partner secret!")
	}

	// 4. Authenticated request with missing payload fields -> 400 Bad Request
	req = httptest.NewRequest(http.MethodPost, "/api/patient/external-registration", bytes.NewBufferString(`{"name":"Alex"}`))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Partner-Secret", validSecret)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for missing phone with valid partner secret, got %d", rr.Code)
	}

	// 5. Valid partner creates new patient -> 201 Created
	body := fmt.Sprintf(`{"name":"Alex Smith","phone":"%s"}`, phone)
	req = httptest.NewRequest(http.MethodPost, "/api/patient/external-registration", bytes.NewBufferString(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Partner-Secret", validSecret)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusCreated {
		t.Fatalf("expected 201 for valid partner external registration, got %d: %s", rr.Code, rr.Body.String())
	}

	var extResp struct {
		Success   bool   `json:"success"`
		Message   string `json:"message"`
		PatientID string `json:"patientId"`
		OTP       string `json:"otp"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &extResp)
	if !extResp.Success || len(extResp.OTP) != 4 {
		t.Errorf("invalid external registration response: %+v", extResp)
	}
	firstPatientID := extResp.PatientID
	firstOTP := extResp.OTP

	// 6. Unauthenticated caller attempts to reset OTP of existing patient -> 401 Unauthorized
	req = httptest.NewRequest(http.MethodPost, "/api/patient/external-registration", bytes.NewBufferString(body))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("SECURITY DEFECT: unauthenticated caller was not rejected when targeting existing patient, got %d", rr.Code)
	}

	// Verify in DB that existing OTP was NOT altered/reset by unauthenticated caller
	var currentOTP *string
	err := srv.DB.Pool.QueryRow(context.Background(), `SELECT "otpCode" FROM "Patient" WHERE "phone" = $1`, phone).Scan(&currentOTP)
	if err != nil || currentOTP == nil || *currentOTP != firstOTP {
		t.Fatalf("SECURITY VIOLATION: Existing patient OTP was modified by unauthenticated caller!")
	}

	// 7. Valid partner updates/resets OTP for existing patient -> 200 OK
	req = httptest.NewRequest(http.MethodPost, "/api/patient/external-registration", bytes.NewBufferString(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Partner-Secret", validSecret)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for re-registration with same phone, got %d: %s", rr.Code, rr.Body.String())
	}

	var reResp struct {
		Success   bool   `json:"success"`
		Message   string `json:"message"`
		PatientID string `json:"patientId"`
		OTP       string `json:"otp"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &reResp)
	if reResp.PatientID != firstPatientID {
		t.Errorf("expected matching patientId %s, got %s", firstPatientID, reResp.PatientID)
	}
	if reResp.OTP == "" {
		t.Errorf("expected non-empty OTP")
	}

	// Verify in DB that OTP was updated to the new value
	var updatedOTP *string
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT "otpCode" FROM "Patient" WHERE "phone" = $1`, phone).Scan(&updatedOTP)
	if updatedOTP == nil || *updatedOTP != reResp.OTP {
		t.Errorf("expected DB to hold updated OTP %s, got %v", reResp.OTP, updatedOTP)
	}
}

func TestBatch4_RegisterUserServerAction(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	unique := uuid.New().String()[:8]
	email := fmt.Sprintf("act_%s@test.local", unique)
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Patient" WHERE "email" = $1`, email)
	})

	// 1. Missing fields -> { error: "Missing required fields" }
	req := httptest.NewRequest(http.MethodPost, "/api/actions/register", bytes.NewBufferString(`{"name":""}`))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for server action failure contract, got %d", rr.Code)
	}
	var errResp map[string]any
	_ = json.Unmarshal(rr.Body.Bytes(), &errResp)
	if errResp["error"] != "Missing required fields" {
		t.Errorf("expected 'Missing required fields', got %v", errResp)
	}

	// 2. Successful creation -> { success: true }
	payload := fmt.Sprintf(`{"name":"Action User","email":"%s","password":"password123","relation":"patient"}`, email)
	req = httptest.NewRequest(http.MethodPost, "/api/actions/register", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for server action success, got %d", rr.Code)
	}
	var successResp map[string]any
	_ = json.Unmarshal(rr.Body.Bytes(), &successResp)
	if successResp["success"] != true {
		t.Errorf("expected success true, got %v", successResp)
	}

	// 3. Duplicate email -> { error: "User already exists with this email" }
	req = httptest.NewRequest(http.MethodPost, "/api/actions/register", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	_ = json.Unmarshal(rr.Body.Bytes(), &errResp)
	if errResp["error"] != "User already exists with this email" {
		t.Errorf("expected 'User already exists with this email', got %v", errResp)
	}
}

func TestBatch4_RecoverID(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	unique := uuid.New().String()[:8]
	email := fmt.Sprintf("rec_%s@test.local", unique)
	patientID := fmt.Sprintf("HCS-88%s", unique[:6])

	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "Patient" ("id", "patientId", "name", "email", "password", "createdAt", "updatedAt")
		VALUES (gen_random_uuid()::text, $1, 'Recover Target', $2, 'hash', NOW(), NOW());
	`, patientID, email)
	if err != nil {
		t.Fatalf("failed to seed patient: %v", err)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Patient" WHERE "email" = $1`, email)
	})

	// 1. Missing identifier -> 400 Bad Request
	req := httptest.NewRequest(http.MethodPost, "/api/patient/recover-id", bytes.NewBufferString(`{"emailOrPhone":""}`))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty identifier, got %d", rr.Code)
	}

	// 2. Malformed email format -> 400 Bad Request
	req = httptest.NewRequest(http.MethodPost, "/api/patient/recover-id", bytes.NewBufferString(`{"emailOrPhone":"invalid@email@format"}`))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for malformed email, got %d", rr.Code)
	}

	// 3. Existing account recovery request
	reqExisting := httptest.NewRequest(http.MethodPost, "/api/patient/recover-id", bytes.NewBufferString(fmt.Sprintf(`{"emailOrPhone":"%s"}`, email)))
	reqExisting.Header.Set("Content-Type", "application/json")
	rrExisting := httptest.NewRecorder()
	srv.Router.ServeHTTP(rrExisting, reqExisting)

	if rrExisting.Code != http.StatusOK {
		t.Fatalf("expected 200 for existing account recovery, got %d: %s", rrExisting.Code, rrExisting.Body.String())
	}

	// 4. Nonexistent account recovery request
	nonexistentEmail := fmt.Sprintf("nonexistent_%s@test.local", unique)
	reqNonexistent := httptest.NewRequest(http.MethodPost, "/api/patient/recover-id", bytes.NewBufferString(fmt.Sprintf(`{"emailOrPhone":"%s"}`, nonexistentEmail)))
	reqNonexistent.Header.Set("Content-Type", "application/json")
	rrNonexistent := httptest.NewRecorder()
	srv.Router.ServeHTTP(rrNonexistent, reqNonexistent)

	if rrNonexistent.Code != http.StatusOK {
		t.Fatalf("expected 200 for nonexistent account recovery (enumeration prevention), got %d: %s", rrNonexistent.Code, rrNonexistent.Body.String())
	}

	// 5. Account existence differences must NOT be disclosed through the public response
	if rrExisting.Code != rrNonexistent.Code {
		t.Errorf("SECURITY DEFECT (Account Enumeration): status code differs between existing (%d) and nonexistent (%d)", rrExisting.Code, rrNonexistent.Code)
	}
	if rrExisting.Body.String() != rrNonexistent.Body.String() {
		t.Errorf("SECURITY DEFECT (Account Enumeration): response body differs between existing and nonexistent:\nExisting: %s\nNonexistent: %s", rrExisting.Body.String(), rrNonexistent.Body.String())
	}

	// 6. Response must NEVER expose fullId
	var existingMap map[string]any
	_ = json.Unmarshal(rrExisting.Body.Bytes(), &existingMap)
	if fullIDVal, exists := existingMap["fullId"]; exists && fullIDVal != "" && fullIDVal != nil {
		t.Errorf("SECURITY DEFECT: fullId exposed in public recovery response: %v", fullIDVal)
	}
	if strings.Contains(rrExisting.Body.String(), patientID) {
		t.Errorf("SECURITY DEFECT: patientId substring leaked in response body: %s", patientID)
	}
}

func TestBatch4_Profile_And_OwnershipEnforcement(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	p1ID := uuid.New().String()
	p1Email := fmt.Sprintf("p1_%s@test.local", p1ID[:8])
	p1PID := "HCS-11223344"

	p2ID := uuid.New().String()
	p2Email := fmt.Sprintf("p2_%s@test.local", p2ID[:8])
	p2PID := "HCS-55667788"

	// Seed two distinct patients
	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "Patient" ("id", "patientId", "name", "email", "password", "createdAt", "updatedAt")
		VALUES 
			($1, $2, 'Patient One', $3, 'hash1', NOW(), NOW()),
			($4, $5, 'Patient Two', $6, 'hash2', NOW(), NOW());
	`, p1ID, p1PID, p1Email, p2ID, p2PID, p2Email)
	if err != nil {
		t.Fatalf("failed to seed patients: %v", err)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Patient" WHERE "id" IN ($1, $2)`, p1ID, p2ID)
	})

	tokenP1, _ := srv.TokenManager.GenerateToken(p1ID, p1Email, "Patient One", models.RolePatient, &p1PID)
	tokenP2, _ := srv.TokenManager.GenerateToken(p2ID, p2Email, "Patient Two", models.RolePatient, &p2PID)

	// 1. Unauthenticated GET /api/patient/profile -> 401 Unauthorized
	req := httptest.NewRequest(http.MethodGet, "/api/patient/profile", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated profile access, got %d", rr.Code)
	}

	// 2. Authenticated GET /api/patient/profile as Patient 1 -> 200 OK (Returns Patient 1 data)
	req = httptest.NewRequest(http.MethodGet, "/api/patient/profile", nil)
	req.Header.Set("Authorization", "Bearer "+tokenP1)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for patient profile get, got %d: %s", rr.Code, rr.Body.String())
	}

	var p1Profile models.Patient
	_ = json.Unmarshal(rr.Body.Bytes(), &p1Profile)
	if p1Profile.ID != p1ID || p1Profile.Name != "Patient One" {
		t.Errorf("expected Patient One profile, got %+v", p1Profile)
	}
	// Password and OTP must not be exposed
	if p1Profile.Password != "" {
		t.Errorf("SECURITY VIOLATION: password exposed in profile GET response!")
	}

	// 3. Authenticated GET /api/patient/profile as Patient 2 -> 200 OK (Returns Patient 2 data, NOT Patient 1)
	req = httptest.NewRequest(http.MethodGet, "/api/patient/profile", nil)
	req.Header.Set("Authorization", "Bearer "+tokenP2)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for patient 2 profile get, got %d", rr.Code)
	}

	var p2Profile models.Patient
	_ = json.Unmarshal(rr.Body.Bytes(), &p2Profile)
	if p2Profile.ID != p2ID || p2Profile.Name != "Patient Two" {
		t.Errorf("expected Patient Two profile, got %+v", p2Profile)
	}

	// 4. Update Profile: Patient 1 updates their profile -> 200 OK
	updateBody := `{"fullName":"Patient One Updated","bloodGroup":"O+","gender":"male"}`
	req = httptest.NewRequest(http.MethodPost, "/api/patient/profile", bytes.NewBufferString(updateBody))
	req.Header.Set("Authorization", "Bearer "+tokenP1)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for profile update, got %d: %s", rr.Code, rr.Body.String())
	}

	var updatedP1 models.Patient
	_ = json.Unmarshal(rr.Body.Bytes(), &updatedP1)
	if updatedP1.Name != "Patient One Updated" || *updatedP1.BloodGroup != "O+" {
		t.Errorf("expected updated fields, got %+v", updatedP1)
	}

	// Verify Patient 2 was NOT modified (strict isolation)
	var p2CheckName string
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT "name" FROM "Patient" WHERE "id" = $1`, p2ID).Scan(&p2CheckName)
	if p2CheckName != "Patient Two" {
		t.Errorf("CROSS-PATIENT CONTAMINATION: Patient 2 name was altered to %s", p2CheckName)
	}
}

func TestBatch4_Dashboard_And_ClinicalIntake(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	patientID := uuid.New().String()
	pEmail := fmt.Sprintf("dash_%s@test.local", patientID[:8])
	pHealthID := "HCS-99887766"

	// Seed patient with address
	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "Patient" ("id", "patientId", "name", "email", "password", "phoneNumber", "address", "createdAt", "updatedAt")
		VALUES ($1, $2, 'Dashboard Patient', $3, 'hash', '+1234567890', '{"city":"Boston","state":"MA"}', NOW(), NOW());
	`, patientID, pHealthID, pEmail)
	if err != nil {
		t.Fatalf("failed to seed dashboard patient: %v", err)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Patient" WHERE "id" = $1`, patientID)
	})

	token, _ := srv.TokenManager.GenerateToken(patientID, pEmail, "Dashboard Patient", models.RolePatient, &pHealthID)

	// 1. GET /api/patient/dashboard -> 200 OK
	req := httptest.NewRequest(http.MethodGet, "/api/patient/dashboard", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for dashboard data, got %d: %s", rr.Code, rr.Body.String())
	}

	var dashResp struct {
		Name         string  `json:"name"`
		PatientID    string  `json:"patientId"`
		Location     string  `json:"location"`
		Phone        string  `json:"phone"`
		ProfileImage string  `json:"profileImage"`
		UrgentAlert  *string `json:"urgentAlert"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &dashResp)
	if dashResp.Name != "Dashboard Patient" || dashResp.PatientID != pHealthID || dashResp.Location != "Boston, MA" {
		t.Errorf("unexpected dashboard response: %+v", dashResp)
	}

	// 2. GET /api/patient/history before submission -> 200 OK with history: null
	req = httptest.NewRequest(http.MethodGet, "/api/patient/history", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for initial history get, got %d", rr.Code)
	}
	var histResp struct {
		History *models.PatientHistory `json:"history"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &histResp)
	if histResp.History != nil {
		t.Errorf("expected nil history before submission, got %+v", histResp.History)
	}

	// 3. POST /api/patient/history -> 201 Created
	histPayload := `{
		"submissionType": "diagnosed",
		"isAlreadyDiagnosed": true,
		"cancerStage": "Stage II",
		"analysisDetails": {
			"drugExtracts": ["Tamoxifen"],
			"diagnosticProcedures": ["Biopsy"],
			"surgicalRadiation": ["Lumpectomy"]
		}
	}`
	req = httptest.NewRequest(http.MethodPost, "/api/patient/history", bytes.NewBufferString(histPayload))
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusCreated {
		t.Fatalf("expected 201 for history submission, got %d: %s", rr.Code, rr.Body.String())
	}

	// 4. Duplicate POST /api/patient/history -> 409 Conflict
	req = httptest.NewRequest(http.MethodPost, "/api/patient/history", bytes.NewBufferString(histPayload))
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusConflict {
		t.Errorf("expected 409 for duplicate history submission, got %d", rr.Code)
	}

	// 5. POST /api/patient/already-diagnosed -> 200 OK (Upsert)
	diagPayload := `{
		"patientName": "Dashboard Patient",
		"age": 48,
		"gender": "female",
		"weight": 62.5,
		"isAlreadyDiagnosed": true,
		"cancerStage": "Stage IIB",
		"additionalNotes": "Treated previously"
	}`
	req = httptest.NewRequest(http.MethodPost, "/api/patient/already-diagnosed", bytes.NewBufferString(diagPayload))
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for already-diagnosed submission, got %d: %s", rr.Code, rr.Body.String())
	}

	// 6. POST /api/patient/contact -> 200 OK (Upsert with consultationRequested = true)
	contactPayload := `{
		"patientName": "Dashboard Patient",
		"age": 48,
		"gender": "female",
		"additionalNotes": "Requesting consultation call"
	}`
	req = httptest.NewRequest(http.MethodPost, "/api/patient/contact", bytes.NewBufferString(contactPayload))
	req.Header.Set("Authorization", "Bearer "+token)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for contact submission, got %d: %s", rr.Code, rr.Body.String())
	}

	// 7. GET /api/patient/journey -> 200 OK with events and milestones
	req = httptest.NewRequest(http.MethodGet, "/api/patient/journey", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for patient journey, got %d: %s", rr.Code, rr.Body.String())
	}

	var journeyResp struct {
		Events     []any              `json:"events"`
		Milestones []server.Milestone `json:"milestones"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &journeyResp)
	if len(journeyResp.Milestones) != 6 {
		t.Errorf("expected 6 journey milestones, got %d", len(journeyResp.Milestones))
	}

	// 8. GET /api/patient/reports -> 200 OK
	req = httptest.NewRequest(http.MethodGet, "/api/patient/reports", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for patient reports, got %d: %s", rr.Code, rr.Body.String())
	}

	// 9. GET /api/patient/reports-with-analysis -> 200 OK
	req = httptest.NewRequest(http.MethodGet, "/api/patient/reports-with-analysis", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for reports with analysis, got %d: %s", rr.Code, rr.Body.String())
	}

	var analysisResp struct {
		Reports  []any `json:"reports"`
		Events   []any `json:"events"`
		Analysis any   `json:"analysis"`
		IsCached bool  `json:"isCached"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &analysisResp)
	if analysisResp.Analysis == nil {
		t.Errorf("expected non-nil analysis payload")
	}
}

func TestBatch4_PatientRole_AccessControl(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	// Create a token for a DOCTOR/ADMIN (non-patient)
	docID := uuid.New().String()
	docEmail := fmt.Sprintf("doctor_%s@test.local", docID[:8])
	docToken, err := srv.TokenManager.GenerateToken(docID, docEmail, "Dr. Smith", models.RoleDoctor, nil)
	if err != nil {
		t.Fatalf("failed to generate doctor token: %v", err)
	}

	endpoints := []struct {
		name   string
		method string
		path   string
		body   string
	}{
		{"Profile GET", http.MethodGet, "/api/patient/profile", ""},
		{"Profile POST", http.MethodPost, "/api/patient/profile", `{"fullName":"Dr. Hacker"}`},
		{"Dashboard GET", http.MethodGet, "/api/patient/dashboard", ""},
		{"History GET", http.MethodGet, "/api/patient/history", ""},
		{"History POST", http.MethodPost, "/api/patient/history", `{"submissionType":"diagnosed"}`},
		{"Already Diagnosed POST", http.MethodPost, "/api/patient/already-diagnosed", `{"patientName":"Test","age":50,"gender":"male","isAlreadyDiagnosed":true,"cancerStage":"Stage I"}`},
		{"Contact POST", http.MethodPost, "/api/patient/contact", `{"patientName":"Test","age":50,"gender":"male"}`},
		{"Journey GET", http.MethodGet, "/api/patient/journey", ""},
		{"Reports GET", http.MethodGet, "/api/patient/reports", ""},
		{"Reports Analysis GET", http.MethodGet, "/api/patient/reports-with-analysis", ""},
	}

	for _, ep := range endpoints {
		t.Run(ep.name, func(t *testing.T) {
			var bodyBuf *bytes.Buffer
			if ep.body != "" {
				bodyBuf = bytes.NewBufferString(ep.body)
			} else {
				bodyBuf = bytes.NewBuffer(nil)
			}
			req := httptest.NewRequest(ep.method, ep.path, bodyBuf)
			req.Header.Set("Authorization", "Bearer "+docToken)
			if ep.body != "" {
				req.Header.Set("Content-Type", "application/json")
			}
			rr := httptest.NewRecorder()
			srv.Router.ServeHTTP(rr, req)

			if rr.Code != http.StatusUnauthorized {
				t.Errorf("SECURITY DEFECT: non-patient accessed %s %s and got status %d: %s", ep.method, ep.path, rr.Code, rr.Body.String())
			}
		})
	}
}

func TestBatch4_PatientOTP_LoginAndInvalidation(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	phone := fmt.Sprintf("+9166%s", uuid.New().String()[:8])
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Patient" WHERE "phone" = $1`, phone)
	})

	// 1. Register externally to generate an OTP
	extBody := fmt.Sprintf(`{"name":"OTP Patient","phone":"%s"}`, phone)
	req := httptest.NewRequest(http.MethodPost, "/api/patient/external-registration", bytes.NewBufferString(extBody))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Partner-Secret", "test_partner_secret_healcancer_2026_local_key")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusCreated {
		t.Fatalf("external registration failed: %d - %s", rr.Code, rr.Body.String())
	}

	var extResp struct {
		Success   bool   `json:"success"`
		PatientID string `json:"patientId"`
		OTP       string `json:"otp"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &extResp)
	if extResp.OTP == "" {
		t.Fatalf("expected non-empty OTP")
	}

	// 2. Log in using phone as identifier and OTP as password via POST /api/auth/login
	loginBody := fmt.Sprintf(`{"identifier":"%s","password":"%s"}`, phone, extResp.OTP)
	req = httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewBufferString(loginBody))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("login with OTP failed: %d - %s", rr.Code, rr.Body.String())
	}

	var loginResp struct {
		Token string `json:"token"`
		User  struct {
			ID   string `json:"id"`
			Role string `json:"role"`
		} `json:"user"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &loginResp)
	if loginResp.User.Role != string(models.RolePatient) {
		t.Errorf("expected role PATIENT, got %s", loginResp.User.Role)
	}

	// 3. Database verification: verify OTP was cleared after use (replay attack prevention)
	var storedOTP *string
	err := srv.DB.Pool.QueryRow(context.Background(), `SELECT "otpCode" FROM "Patient" WHERE "id" = $1`, loginResp.User.ID).Scan(&storedOTP)
	if err != nil {
		t.Fatalf("failed to query patient OTP status: %v", err)
	}
	if storedOTP != nil {
		t.Errorf("SECURITY DEFECT: OTP was not cleared after successful login! Stored: %s", *storedOTP)
	}

	// 4. Attempt login with the SAME OTP again -> must fail with 401 Unauthorized
	req = httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewBufferString(loginBody))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("SECURITY DEFECT: Replayed OTP was accepted! Status %d", rr.Code)
	}
}
