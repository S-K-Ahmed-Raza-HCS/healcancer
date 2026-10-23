package server_test

import (
	"bytes"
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

func TestBatch5A_DoctorTreatment(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		t.Fatal("test server not initialized")
	}

	ctx := context.Background()
	suffix := uuid.New().String()[:8]
	docEmail := fmt.Sprintf("doctor_treat_%s@test.local", suffix)
	docID := uuid.New().String()

	// Hash an initial password with Argon2id
	hashedPass, err := srv.Verifier.HashPassword("DoctorPass123!")
	if err != nil {
		t.Fatalf("failed to hash password: %v", err)
	}

	// Create test doctor in "Doctor" table
	doctor := &models.Doctor{
		ID:                 docID,
		Name:               "Dr. Batch 5A",
		Email:              docEmail,
		Qualification:      "MD Oncology",
		Experience:         12,
		Password:           hashedPass,
		MustChangePassword: true,
		Role:               "DOCTOR",
	}
	_, err = srv.Repo.CreateDoctor(ctx, doctor)
	if err != nil {
		t.Fatalf("failed to create doctor: %v", err)
	}

	// Create test patient and patient history
	patientEmail := fmt.Sprintf("patient_treat_%s@test.local", suffix)
	patientID := uuid.New().String()
	pHealthID := fmt.Sprintf("HCS-5A-%s", suffix)

	patient := &models.Patient{
		ID:        patientID,
		PatientID: &pHealthID,
		Name:      "Clinical Patient 5A",
		Email:     &patientEmail,
		Password:  hashedPass,
	}
	_, err = srv.Repo.CreatePatient(ctx, patient, "system")
	if err != nil {
		t.Fatalf("failed to create patient: %v", err)
	}

	history := &models.PatientHistory{
		PatientID:      patientID,
		SubmissionType: models.SubmissionDiagnosed,
		Status:         models.HistoryPending,
		PatientName:    patient.Name,
	}
	createdHistory, err := srv.Repo.CreatePatientHistory(ctx, history, "system")
	if err != nil {
		t.Fatalf("failed to create patient history: %v", err)
	}

	// Clean up after tests
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "TreatmentPlan" WHERE "doctorId" = $1`, docID)
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "PatientHistory" WHERE "patientId" = $1`, patientID)
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "Patient" WHERE "id" = $1`, patientID)
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "Doctor" WHERE "id" = $1`, docID)
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "User" WHERE "email" = $1`, docEmail)
	})

	docToken, err := srv.TokenManager.GenerateToken(docID, docEmail, doctor.Name, models.RoleDoctor, nil)
	if err != nil {
		t.Fatalf("failed to generate doctor token: %v", err)
	}

	patientToken, err := srv.TokenManager.GenerateToken(patientID, patientEmail, patient.Name, models.RolePatient, &pHealthID)
	if err != nil {
		t.Fatalf("failed to generate patient token: %v", err)
	}

	// 1. Unauthenticated access -> 401 Unauthorized
	t.Run("Unauthenticated_Returns401", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/api/doctor/treatment", bytes.NewBufferString(`{}`))
		req.Header.Set("Content-Type", "application/json")
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusUnauthorized {
			t.Errorf("expected 401 for unauthenticated request, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	// 2. Incorrect role (PATIENT) -> 403 Forbidden
	t.Run("IncorrectRole_Returns403", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/api/doctor/treatment", bytes.NewBufferString(`{}`))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+patientToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected 403 for non-doctor role, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	// 3. Validation failure: missing required fields -> 400 Bad Request
	t.Run("MissingFields_Returns400", func(t *testing.T) {
		cases := []struct {
			name string
			body string
		}{
			{"EmptyBody", `{}`},
			{"MissingPatientId", fmt.Sprintf(`{"historyId":"%s","diagnosis":"Stage II"}`, createdHistory.ID)},
			{"MissingHistoryId", fmt.Sprintf(`{"patientId":"%s","diagnosis":"Stage II"}`, patientID)},
			{"MissingDiagnosis", fmt.Sprintf(`{"historyId":"%s","patientId":"%s"}`, createdHistory.ID, patientID)},
			{"WhitespaceDiagnosis", fmt.Sprintf(`{"historyId":"%s","patientId":"%s","diagnosis":"   "}`, createdHistory.ID, patientID)},
		}

		for _, tc := range cases {
			t.Run(tc.name, func(t *testing.T) {
				req := httptest.NewRequest(http.MethodPost, "/api/doctor/treatment", bytes.NewBufferString(tc.body))
				req.Header.Set("Content-Type", "application/json")
				req.Header.Set("Authorization", "Bearer "+docToken)
				rr := httptest.NewRecorder()
				srv.Router.ServeHTTP(rr, req)

				if rr.Code != http.StatusBadRequest {
					t.Errorf("expected 400 for %s, got %d: %s", tc.name, rr.Code, rr.Body.String())
				}
				var resp map[string]string
				_ = json.Unmarshal(rr.Body.Bytes(), &resp)
				if resp["error"] != "Missing required fields" {
					t.Errorf("expected 'Missing required fields', got '%s'", resp["error"])
				}
			})
		}
	})

	// 4. Invalid followUpDate format -> 400 Bad Request
	t.Run("InvalidDateFormat_Returns400", func(t *testing.T) {
		body := fmt.Sprintf(`{
			"historyId": "%s",
			"patientId": "%s",
			"diagnosis": "Breast Carcinoma",
			"followUpDate": "not-a-valid-date"
		}`, createdHistory.ID, patientID)

		req := httptest.NewRequest(http.MethodPost, "/api/doctor/treatment", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusBadRequest {
			t.Errorf("expected 400 for invalid followUpDate, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	// 5. Patient history not found -> 404 or 500
	t.Run("NonExistentHistory_ReturnsError", func(t *testing.T) {
		fakeHistoryID := uuid.New().String()
		body := fmt.Sprintf(`{
			"historyId": "%s",
			"patientId": "%s",
			"diagnosis": "Adenocarcinoma",
			"medications": [{"name": "Cisplatin", "dosage": "50mg"}]
		}`, fakeHistoryID, patientID)

		req := httptest.NewRequest(http.MethodPost, "/api/doctor/treatment", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusNotFound && rr.Code != http.StatusInternalServerError {
			t.Errorf("expected 404 or 500 for missing history, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	// 5b. Patient ID mismatch: history belongs to patientID, but different patientId is supplied -> 400 Bad Request
	t.Run("MismatchedPatientId_Returns400", func(t *testing.T) {
		otherPatientID := uuid.New().String()
		body := fmt.Sprintf(`{
			"historyId": "%s",
			"patientId": "%s",
			"diagnosis": "Stage III Melanoma",
			"medications": [{"name": "Pembrolizumab", "dosage": "200mg"}]
		}`, createdHistory.ID, otherPatientID)

		req := httptest.NewRequest(http.MethodPost, "/api/doctor/treatment", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 for mismatched patientId, got %d: %s", rr.Code, rr.Body.String())
		}
		var resp map[string]string
		_ = json.Unmarshal(rr.Body.Bytes(), &resp)
		if resp["error"] != "Patient history does not match patient ID" {
			t.Errorf("expected 'Patient history does not match patient ID', got '%s'", resp["error"])
		}

		// Verify database state: no treatment plan was created and history status is still 'pending'
		var statusAfter string
		_ = srv.DB.Pool.QueryRow(ctx, `SELECT "status" FROM "PatientHistory" WHERE "id" = $1`, createdHistory.ID).Scan(&statusAfter)
		if statusAfter != "pending" {
			t.Errorf("expected history status to remain 'pending' after rollback, got '%s'", statusAfter)
		}
	})

	// 6. Successful treatment plan creation
	t.Run("Success_CreatesPlanAndUpdatesHistoryStatus", func(t *testing.T) {
		followUpStr := time.Now().Add(14 * 24 * time.Hour).UTC().Format(time.RFC3339)
		body := fmt.Sprintf(`{
			"historyId": "%s",
			"patientId": "%s",
			"diagnosis": "Stage II Invasive Ductal Carcinoma",
			"medications": [
				{"name": "Tamoxifen", "dosage": "20mg daily", "duration": "5 years"},
				{"name": "Ondansetron", "dosage": "8mg as needed", "duration": "PRN"}
			],
			"notes": "Patient advised to maintain hydration and report febrile episodes immediately.",
			"followUpDate": "%s"
		}`, createdHistory.ID, patientID, followUpStr)

		req := httptest.NewRequest(http.MethodPost, "/api/doctor/treatment", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Fatalf("expected 200 for successful treatment creation, got %d: %s", rr.Code, rr.Body.String())
		}

		var resp map[string]string
		if err := json.Unmarshal(rr.Body.Bytes(), &resp); err != nil {
			t.Fatalf("failed to decode response JSON: %v", err)
		}

		if resp["message"] != "Treatment plan created successfully" {
			t.Errorf("expected message 'Treatment plan created successfully', got '%s'", resp["message"])
		}
		if resp["planId"] == "" {
			t.Errorf("expected non-empty planId in response")
		}

		// Verify database state: TreatmentPlan inserted
		var (
			storedDoctorID string
			storedDiag     string
			storedNotes    *string
		)
		err := srv.DB.Pool.QueryRow(ctx, `
			SELECT "doctorId", "diagnosis", "notes"
			FROM "TreatmentPlan"
			WHERE "id" = $1
		`, resp["planId"]).Scan(&storedDoctorID, &storedDiag, &storedNotes)
		if err != nil {
			t.Fatalf("failed to query inserted treatment plan from database: %v", err)
		}
		if storedDoctorID != docID {
			t.Errorf("expected doctorId %s, got %s", docID, storedDoctorID)
		}
		if storedDiag != "Stage II Invasive Ductal Carcinoma" {
			t.Errorf("expected diagnosis 'Stage II Invasive Ductal Carcinoma', got '%s'", storedDiag)
		}
		if storedNotes == nil || *storedNotes == "" {
			t.Errorf("expected notes to be populated")
		}

		// Verify database state: PatientHistory status updated to 'in_review'
		var updatedStatus string
		err = srv.DB.Pool.QueryRow(ctx, `
			SELECT "status" FROM "PatientHistory" WHERE "id" = $1
		`, createdHistory.ID).Scan(&updatedStatus)
		if err != nil {
			t.Fatalf("failed to query updated patient history status: %v", err)
		}
		if updatedStatus != "in_review" {
			t.Errorf("expected history status 'in_review', got '%s'", updatedStatus)
		}
	})
}

func TestBatch5A_DoctorChangePassword(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		t.Fatal("test server not initialized")
	}

	ctx := context.Background()
	suffix := uuid.New().String()[:8]
	docEmail := fmt.Sprintf("doctor_pwd_%s@test.local", suffix)
	docID := uuid.New().String()
	originalPassword := "OriginalPass123!"

	hashedPass, err := srv.Verifier.HashPassword(originalPassword)
	if err != nil {
		t.Fatalf("failed to hash password: %v", err)
	}

	doctor := &models.Doctor{
		ID:                 docID,
		Name:               "Dr. Password Test",
		Email:              docEmail,
		Qualification:      "MS Surgical Oncology",
		Experience:         8,
		Password:           hashedPass,
		MustChangePassword: true,
		Role:               "DOCTOR",
	}
	_, err = srv.Repo.CreateDoctor(ctx, doctor)
	if err != nil {
		t.Fatalf("failed to create doctor: %v", err)
	}

	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "Doctor" WHERE "id" = $1`, docID)
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "User" WHERE "email" = $1`, docEmail)
	})

	docToken, err := srv.TokenManager.GenerateToken(docID, docEmail, doctor.Name, models.RoleDoctor, nil)
	if err != nil {
		t.Fatalf("failed to generate doctor token: %v", err)
	}

	// 1. Unauthenticated access -> 401 Unauthorized
	t.Run("Unauthenticated_Returns401", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/api/doctor/change-password", bytes.NewBufferString(`{}`))
		req.Header.Set("Content-Type", "application/json")
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusUnauthorized {
			t.Errorf("expected 401 for unauthenticated request, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	// 2. Incorrect role (NURSE) -> 403 Forbidden
	t.Run("IncorrectRole_Returns403", func(t *testing.T) {
		nurseToken, _ := srv.TokenManager.GenerateToken("nurse_id", "nurse@test.local", "Nurse Staff", models.RoleNurse, nil)
		req := httptest.NewRequest(http.MethodPost, "/api/doctor/change-password", bytes.NewBufferString(`{}`))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+nurseToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected 403 for nurse role, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	// 3. Validation failure: missing fields -> 400 Bad Request
	t.Run("MissingFields_Returns400", func(t *testing.T) {
		cases := []struct {
			name string
			body string
			want string
		}{
			{"EmptyBody", `{}`, "All fields are required"},
			{"MissingConfirm", `{"newPassword":"NewSecurePass123"}`, "All fields are required"},
			{"MissingNew", `{"confirmPassword":"NewSecurePass123"}`, "All fields are required"},
			{"PasswordsMismatch", `{"newPassword":"PassOne123","confirmPassword":"PassTwo456"}`, "Passwords do not match"},
			{"TooShortPassword", `{"newPassword":"12345","confirmPassword":"12345"}`, "Password must be at least 6 characters"},
		}

		for _, tc := range cases {
			t.Run(tc.name, func(t *testing.T) {
				req := httptest.NewRequest(http.MethodPost, "/api/doctor/change-password", bytes.NewBufferString(tc.body))
				req.Header.Set("Content-Type", "application/json")
				req.Header.Set("Authorization", "Bearer "+docToken)
				rr := httptest.NewRecorder()
				srv.Router.ServeHTTP(rr, req)

				if rr.Code != http.StatusBadRequest {
					t.Errorf("expected 400 for %s, got %d: %s", tc.name, rr.Code, rr.Body.String())
				}
				var resp map[string]string
				_ = json.Unmarshal(rr.Body.Bytes(), &resp)
				if resp["error"] != tc.want {
					t.Errorf("expected '%s', got '%s'", tc.want, resp["error"])
				}
			})
		}
	})

	// 4. Forced first-login password change (mustChangePassword == true) WITHOUT currentPassword succeeds
	t.Run("ForcedChange_WithoutCurrentPassword_Succeeds", func(t *testing.T) {
		forcedNewPass := "ForcedNewPass999!"
		body := fmt.Sprintf(`{
			"newPassword": "%s",
			"confirmPassword": "%s"
		}`, forcedNewPass, forcedNewPass)

		req := httptest.NewRequest(http.MethodPost, "/api/doctor/change-password", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Fatalf("expected 200 for forced password change without currentPassword, got %d: %s", rr.Code, rr.Body.String())
		}

		// Verify mustChangePassword is now false
		var mustChange bool
		err = srv.DB.Pool.QueryRow(ctx, `SELECT "mustChangePassword" FROM "Doctor" WHERE "id" = $1`, docID).Scan(&mustChange)
		if err != nil {
			t.Fatalf("failed to query doctor: %v", err)
		}
		if mustChange {
			t.Errorf("expected mustChangePassword to be false after forced change")
		}
	})

	// 5. Ordinary password change (mustChangePassword == false) WITHOUT currentPassword -> 400 Bad Request
	t.Run("OrdinaryChange_WithoutCurrentPassword_Returns400", func(t *testing.T) {
		body := `{
			"newPassword": "OrdinaryPass777!",
			"confirmPassword": "OrdinaryPass777!"
		}`
		req := httptest.NewRequest(http.MethodPost, "/api/doctor/change-password", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 for ordinary password change without currentPassword, got %d: %s", rr.Code, rr.Body.String())
		}
		var resp map[string]string
		_ = json.Unmarshal(rr.Body.Bytes(), &resp)
		if resp["error"] != "Current password is required" {
			t.Errorf("expected 'Current password is required', got '%s'", resp["error"])
		}
	})

	// 6. Ordinary password change with wrong currentPassword -> 400 Bad Request & preserves password
	t.Run("OrdinaryChange_WrongCurrentPassword_Returns400", func(t *testing.T) {
		body := `{
			"currentPassword": "WrongCurrentPassword!",
			"newPassword": "ValidNewPassword999!",
			"confirmPassword": "ValidNewPassword999!"
		}`
		req := httptest.NewRequest(http.MethodPost, "/api/doctor/change-password", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusBadRequest {
			t.Fatalf("expected 400 for wrong current password, got %d: %s", rr.Code, rr.Body.String())
		}

		var resp map[string]string
		_ = json.Unmarshal(rr.Body.Bytes(), &resp)
		if resp["error"] != "Current password does not match" {
			t.Errorf("expected 'Current password does not match', got '%s'", resp["error"])
		}
	})

	// 7. Ordinary password change with correct currentPassword succeeds
	t.Run("OrdinaryChange_CorrectCurrentPassword_SucceedsAndVerifiesLogin", func(t *testing.T) {
		currentPassword := "ForcedNewPass999!"
		newPassword := "FinalDoctorPass321!"
		body := fmt.Sprintf(`{
			"currentPassword": "%s",
			"newPassword": "%s",
			"confirmPassword": "%s"
		}`, currentPassword, newPassword, newPassword)

		req := httptest.NewRequest(http.MethodPost, "/api/doctor/change-password", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Fatalf("expected 200 for successful password change, got %d: %s", rr.Code, rr.Body.String())
		}

		var resp map[string]string
		_ = json.Unmarshal(rr.Body.Bytes(), &resp)
		if resp["message"] != "Password updated successfully" {
			t.Errorf("expected message 'Password updated successfully', got '%s'", resp["message"])
		}

		// Verify database state: mustChangePassword is false
		var (
			newHash            string
			mustChangePassword bool
		)
		err = srv.DB.Pool.QueryRow(ctx, `
			SELECT "password", "mustChangePassword" FROM "Doctor" WHERE "id" = $1
		`, docID).Scan(&newHash, &mustChangePassword)
		if err != nil {
			t.Fatalf("failed to query updated doctor record: %v", err)
		}
		if mustChangePassword {
			t.Errorf("expected mustChangePassword to be false after password change")
		}

		// Verify Argon2id verification of new password
		validNew, err := srv.Verifier.VerifyPassword(newPassword, newHash)
		if err != nil || !validNew {
			t.Errorf("new password failed Argon2id verification against stored hash: %v", err)
		}

		// Verify old password no longer verifies
		validOld, _ := srv.Verifier.VerifyPassword(currentPassword, newHash)
		if validOld {
			t.Errorf("old password still verified against new hash")
		}

		// Verify login with OLD password fails (401)
		loginOldBody := fmt.Sprintf(`{"identifier":"%s","password":"%s"}`, docEmail, currentPassword)
		loginOldReq := httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewBufferString(loginOldBody))
		loginOldReq.Header.Set("Content-Type", "application/json")
		loginOldRR := httptest.NewRecorder()
		srv.Router.ServeHTTP(loginOldRR, loginOldReq)

		if loginOldRR.Code != http.StatusUnauthorized {
			t.Errorf("expected 401 when logging in with old password, got %d: %s", loginOldRR.Code, loginOldRR.Body.String())
		}

		// Verify login with NEW password succeeds (200)
		loginNewBody := fmt.Sprintf(`{"identifier":"%s","password":"%s"}`, docEmail, newPassword)
		loginNewReq := httptest.NewRequest(http.MethodPost, "/api/auth/login", bytes.NewBufferString(loginNewBody))
		loginNewReq.Header.Set("Content-Type", "application/json")
		loginNewRR := httptest.NewRecorder()
		srv.Router.ServeHTTP(loginNewRR, loginNewReq)

		if loginNewRR.Code != http.StatusOK {
			t.Fatalf("expected 200 when logging in with new password, got %d: %s", loginNewRR.Code, loginNewRR.Body.String())
		}

		var loginResp map[string]any
		_ = json.Unmarshal(loginNewRR.Body.Bytes(), &loginResp)
		if loginResp["token"] == nil || loginResp["token"] == "" {
			t.Errorf("expected non-empty token in login response")
		}
	})
}
