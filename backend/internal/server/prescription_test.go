package server_test

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/google/uuid"
	"healcancer/backend/internal/models"
)

func TestDoctorPrescriptionWorkflow(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		t.Fatal("test server not initialized")
	}

	ctx := context.Background()
	suffix := uuid.New().String()[:8]
	docEmail := fmt.Sprintf("doctor_rx_%s@test.local", suffix)
	docUserID := uuid.New().String()
	docClerkID := fmt.Sprintf("clerk_rx_%s", suffix)

	docFirst := "Sarah"
	docLast := "Jenkins"
	docQual := "MD, DM (Medical Oncology)"
	hashedPass, err := srv.Verifier.HashPassword("RxDoctorPass123!")
	if err != nil {
		t.Fatalf("failed to hash password: %v", err)
	}

	// 1. Create doctor in User table (which PrescriptionRecord foreign key references)
	doctorUser := &models.User{
		ID:                 docUserID,
		ClerkID:            &docClerkID,
		Email:              docEmail,
		Password:           &hashedPass,
		FirstName:          &docFirst,
		LastName:           &docLast,
		Role:               models.RoleDoctor,
		Qualification:      &docQual,
		MustChangePassword: false,
	}
	_, err = srv.Repo.CreateUser(ctx, doctorUser)
	if err != nil {
		t.Fatalf("failed to create doctor user: %v", err)
	}

	// Also insert into Doctor table for relational consistency
	doctorDoc := &models.Doctor{
		ID:                 docUserID,
		Name:               fmt.Sprintf("%s %s", docFirst, docLast),
		Email:              docEmail,
		Qualification:      docQual,
		Experience:         15,
		Password:           hashedPass,
		MustChangePassword: false,
		Role:               "DOCTOR",
	}
	_, _ = srv.Repo.CreateDoctor(ctx, doctorDoc)

	// 2. Create test Risk Assessment
	assessmentID := uuid.New().String()
	score := 75
	assessment := &models.RiskAssessment{
		ID:                assessmentID,
		Name:              "Patient Jane Doe",
		Age:               52,
		Phone:             "+91 91234 56789",
		Gender:            "Female",
		Answers:           json.RawMessage(`{"q1": "yes", "q2": "no"}`),
		Bucket:            "HIGH",
		Score:             &score,
		Reasons:           json.RawMessage(`["Family history of breast cancer", "Palpable lump"]`),
		RecommendedAction: "Immediate Mammography & Oncology Consultation",
		Status:            0,
	}
	_, err = srv.Repo.CreateRiskAssessment(ctx, assessment)
	if err != nil {
		t.Fatalf("failed to create risk assessment: %v", err)
	}

	// 3. Create regular patient token for role rejection tests
	patientID := uuid.New().String()
	patientEmail := fmt.Sprintf("patient_rx_%s@test.local", suffix)
	pHealthID := fmt.Sprintf("HCS-RX-%s", suffix)

	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "PrescriptionRecord" WHERE "doctorId" = $1`, docUserID)
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "RiskAssessment" WHERE "id" = $1`, assessmentID)
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "User" WHERE "id" = $1`, docUserID)
		_, _ = srv.DB.Pool.Exec(ctx, `DELETE FROM "Doctor" WHERE "id" = $1`, docUserID)
		_ = os.RemoveAll("uploads")
	})

	docToken, err := srv.TokenManager.GenerateToken(docUserID, docEmail, "Dr. Sarah Jenkins", models.RoleDoctor, nil)
	if err != nil {
		t.Fatalf("failed to generate doctor token: %v", err)
	}

	patientToken, err := srv.TokenManager.GenerateToken(patientID, patientEmail, "Patient Jane", models.RolePatient, &pHealthID)
	if err != nil {
		t.Fatalf("failed to generate patient token: %v", err)
	}

	// ==========================================
	// Test Suite A: POST /api/doctor/prescription (HTTP Route)
	// ==========================================
	t.Run("HTTP_Prescription_Unauthenticated_Returns401", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/api/doctor/prescription", bytes.NewBufferString(`{}`))
		req.Header.Set("Content-Type", "application/json")
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusUnauthorized {
			t.Errorf("expected 401 for unauthenticated request, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	t.Run("HTTP_Prescription_IncorrectRole_Returns403", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/api/doctor/prescription", bytes.NewBufferString(`{}`))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+patientToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusForbidden {
			t.Errorf("expected 403 for non-doctor role, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	t.Run("HTTP_Prescription_MissingFields_Returns400", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodPost, "/api/doctor/prescription", bytes.NewBufferString(`{}`))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusBadRequest {
			t.Errorf("expected 400 for missing fields, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	t.Run("HTTP_Prescription_NonExistentAssessment_Returns404", func(t *testing.T) {
		fakeID := uuid.New().String()
		body := fmt.Sprintf(`{
			"riskAssessmentId": "%s",
			"tests": [{"name":"Bilateral Mammogram","category":"Radiology","description":"Urgent"}]
		}`, fakeID)

		req := httptest.NewRequest(http.MethodPost, "/api/doctor/prescription", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusNotFound {
			t.Errorf("expected 404 for nonexistent assessment, got %d: %s", rr.Code, rr.Body.String())
		}
	})

	t.Run("HTTP_Prescription_JSONSuccess_GeneratesPDFAndSavesRecord", func(t *testing.T) {
		body := fmt.Sprintf(`{
			"riskAssessmentId": "%s",
			"tests": [
				{
					"name": "Digital Bilateral Diagnostic Mammography",
					"category": "Breast Imaging",
					"description": "Standard views with spot compression"
				},
				{
					"name": "Ultrasound Guided Fine Needle Aspiration",
					"category": "Interventional Pathology",
					"description": "Target right upper quadrant lesion"
				}
			],
			"notes": "Follow-up consultation in 5 business days with biopsy histopathology."
		}`, assessmentID)

		req := httptest.NewRequest(http.MethodPost, "/api/doctor/prescription", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Fatalf("expected 200 for successful prescription generation, got %d: %s", rr.Code, rr.Body.String())
		}

		var resp map[string]any
		if err := json.Unmarshal(rr.Body.Bytes(), &resp); err != nil {
			t.Fatalf("failed to decode response JSON: %v", err)
		}

		if resp["success"] != true {
			t.Errorf("expected success: true, got %v", resp["success"])
		}
		pdfURL, _ := resp["pdfUrl"].(string)
		if pdfURL == "" {
			t.Errorf("expected non-empty pdfUrl")
		}
		recordID, _ := resp["recordId"].(string)
		if recordID == "" {
			t.Errorf("expected non-empty recordId")
		}

		// Verify database row
		var (
			storedDoctorID string
			storedPDFURL   string
		)
		err = srv.DB.Pool.QueryRow(ctx, `
			SELECT "doctorId", "pdfUrl" FROM "PrescriptionRecord" WHERE "id" = $1
		`, recordID).Scan(&storedDoctorID, &storedPDFURL)
		if err != nil {
			t.Fatalf("failed to query saved PrescriptionRecord: %v", err)
		}
		if storedDoctorID != docUserID {
			t.Errorf("expected doctorId %s, got %s", docUserID, storedDoctorID)
		}
		if storedPDFURL != pdfURL {
			t.Errorf("expected pdfUrl %s, got %s", pdfURL, storedPDFURL)
		}
	})

	t.Run("HTTP_Prescription_MultipartWithAudio_Succeeds", func(t *testing.T) {
		buf := &bytes.Buffer{}
		writer := multipart.NewWriter(buf)

		_ = writer.WriteField("riskAssessmentId", assessmentID)
		_ = writer.WriteField("tests", `[{"name":"Serum CA-125","category":"Serology","description":"Fasting"}]`)
		_ = writer.WriteField("notes", "Oral consultation recorded on audio.")

		// Mock webm audio file
		audioPart, _ := writer.CreateFormFile("audioFile", "consult.webm")
		audioContent := []byte("RIFF1234WEBM-AUDIO-MOCK-DATA")
		_, _ = audioPart.Write(audioContent)
		_ = writer.Close()

		req := httptest.NewRequest(http.MethodPost, "/api/doctor/prescription", buf)
		req.Header.Set("Content-Type", writer.FormDataContentType())
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Fatalf("expected 200 for multipart upload, got %d: %s", rr.Code, rr.Body.String())
		}

		var resp map[string]any
		_ = json.Unmarshal(rr.Body.Bytes(), &resp)
		if resp["success"] != true {
			t.Errorf("expected success: true, got %v", resp["success"])
		}
		audioURL, _ := resp["audioUrl"].(string)
		if audioURL == "" {
			t.Errorf("expected non-empty audioUrl in response")
		}
	})

	// ==========================================
	// Test Suite B: POST /api/actions/doctor/generate-prescription (Server Action)
	// ==========================================
	t.Run("Action_GeneratePrescription_EmptyTests_ReturnsFailure", func(t *testing.T) {
		body := fmt.Sprintf(`{
			"riskAssessmentId": "%s",
			"tests": []
		}`, assessmentID)

		req := httptest.NewRequest(http.MethodPost, "/api/actions/doctor/generate-prescription", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Errorf("expected 200 wrapper for server action, got %d", rr.Code)
		}
		var resp map[string]any
		_ = json.Unmarshal(rr.Body.Bytes(), &resp)
		if resp["success"] != false {
			t.Errorf("expected success: false for empty tests")
		}
		if resp["error"] != "At least one diagnostic test is required to finalize the prescription." {
			t.Errorf("expected specific validation error message, got: %v", resp["error"])
		}
	})

	t.Run("Action_GeneratePrescription_WithAudioBase64_Succeeds", func(t *testing.T) {
		mockAudioData := []byte("audio-base64-test-bytes")
		b64 := base64.StdEncoding.EncodeToString(mockAudioData)

		body := fmt.Sprintf(`{
			"riskAssessmentId": "%s",
			"tests": [
				{
					"id": "t-1",
					"name": "Contrast Enhanced MRI Pelvis",
					"category": "MRI",
					"description": "Axial, sagittal and coronal planes"
				}
			],
			"notes": "Action notes finalized with doctor audio.",
			"audioBase64": "data:audio/webm;base64,%s"
		}`, assessmentID, b64)

		req := httptest.NewRequest(http.MethodPost, "/api/actions/doctor/generate-prescription", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		if rr.Code != http.StatusOK {
			t.Fatalf("expected 200, got %d: %s", rr.Code, rr.Body.String())
		}
		var resp map[string]any
		_ = json.Unmarshal(rr.Body.Bytes(), &resp)
		if resp["success"] != true {
			t.Fatalf("expected success: true, got %v: error=%v", resp["success"], resp["error"])
		}
		if resp["pdfUrl"] == nil || resp["pdfUrl"] == "" {
			t.Errorf("expected non-empty pdfUrl")
		}
		if resp["audioUrl"] == nil || resp["audioUrl"] == "" {
			t.Errorf("expected non-empty audioUrl")
		}
	})

	// ==========================================
	// Test Suite C: POST /api/actions/doctor/create-prescription (Server Action)
	// ==========================================
	t.Run("Action_CreatePrescription_MissingFields_ReturnsFailure", func(t *testing.T) {
		body := `{}`
		req := httptest.NewRequest(http.MethodPost, "/api/actions/doctor/create-prescription", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		var resp map[string]any
		_ = json.Unmarshal(rr.Body.Bytes(), &resp)
		if resp["success"] != false {
			t.Errorf("expected success: false for empty fields")
		}
	})

	t.Run("Action_CreatePrescription_Valid_Succeeds", func(t *testing.T) {
		body := fmt.Sprintf(`{
			"riskAssessmentId": "%s",
			"tests": [
				{
					"name": "Positron Emission Tomography (PET-CT)",
					"category": "Nuclear Medicine",
					"description": "Whole body scan"
				}
			],
			"diagnosis": "Suspicious pulmonary nodule",
			"medications": [
				{"name": "Levofloxacin", "dosage": "500mg", "frequency": "Once daily", "duration": "7 days"}
			],
			"notes": "Complete 7 day antibiotic course prior to re-scan.",
			"audioUrl": "https://example.com/audio/test.webm"
		}`, assessmentID)

		req := httptest.NewRequest(http.MethodPost, "/api/actions/doctor/create-prescription", bytes.NewBufferString(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Authorization", "Bearer "+docToken)
		rr := httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)

		var resp map[string]any
		_ = json.Unmarshal(rr.Body.Bytes(), &resp)
		if resp["success"] != true {
			t.Fatalf("expected success: true, got %v: error=%v", resp["success"], resp["error"])
		}
		if resp["prescription"] == nil {
			t.Errorf("expected prescription object in response")
		}
	})
}
