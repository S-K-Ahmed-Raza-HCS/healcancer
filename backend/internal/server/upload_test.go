package server_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/google/uuid"
	"healcancer/backend/internal/gemini"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/storage"
)

// Helper mock storage uploader
type mockStorageUploader struct {
	shouldFail bool
}

func (m *mockStorageUploader) Upload(ctx context.Context, data []byte, folder, filename, resourceType string) (string, error) {
	if m.shouldFail {
		return "", fmt.Errorf("simulated storage failure")
	}
	return fmt.Sprintf("https://mock.storage.local/%s/%s", folder, filename), nil
}

func (m *mockStorageUploader) UploadDetailed(ctx context.Context, data []byte, folder, filename, resourceType string) (*storage.UploadResult, error) {
	if m.shouldFail {
		return nil, fmt.Errorf("simulated storage failure")
	}
	return &storage.UploadResult{
		SecureURL:        fmt.Sprintf("https://mock.storage.local/%s/%s", folder, filename),
		PublicID:         fmt.Sprintf("%s/%s", folder, filename),
		OriginalFilename: filename,
		Format:           "jpg",
		Bytes:            len(data),
	}, nil
}

func (m *mockStorageUploader) IsCloudinaryConfigured() bool {
	return true
}

// 1. Minimal 1x1 valid PNG image bytes (header + IHDR + IDAT + IEND)
var samplePNGBytes = []byte{
	0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
	0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
	0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 0x89, 0x00, 0x00, 0x00,
	0x0A, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
	0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49,
	0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82,
}

// Minimal valid PDF header bytes
var samplePDFBytes = []byte("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< >>\n%%EOF")

func createMultipartRequest(url, fieldName, filename string, fileBytes []byte) (*http.Request, error) {
	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)

	if len(fileBytes) > 0 || filename != "" {
		part, err := writer.CreateFormFile(fieldName, filename)
		if err != nil {
			return nil, err
		}
		if _, err := part.Write(fileBytes); err != nil {
			return nil, err
		}
	}
	if err := writer.Close(); err != nil {
		return nil, err
	}

	req := httptest.NewRequest(http.MethodPost, url, body)
	req.Header.Set("Content-Type", writer.FormDataContentType())
	return req, nil
}

// ============================================================================
// 1. TestUploadImage
// ============================================================================

func TestUploadImage(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	// 1. Unauthenticated -> 401
	unauthReq, _ := createMultipartRequest("/api/upload/image", "file", "test.png", samplePNGBytes)
	unauthRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(unauthRR, unauthReq)
	if unauthRR.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated upload/image, got %d", unauthRR.Code)
	}

	// 2. Wrong Role (Patient or Nurse) -> 403 Forbidden
	_, _, nurseToken := createTestUserWithRole(t, models.RoleNurse, "NursePass123!")
	nurseReq, _ := createMultipartRequest("/api/upload/image", "file", "test.png", samplePNGBytes)
	nurseReq.Header.Set("Authorization", "Bearer "+nurseToken)
	nurseRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(nurseRR, nurseReq)
	if nurseRR.Code != http.StatusForbidden {
		t.Errorf("expected 403 for nurse upload/image, got %d", nurseRR.Code)
	}

	// 3. Admin user -> Authorized
	_, _, adminToken := createTestUserWithRole(t, models.RoleAdmin, "AdminPass123!")

	// 4. No file uploaded -> 400 Bad Request
	emptyReq, _ := createMultipartRequest("/api/upload/image", "wrong_field", "", nil)
	emptyReq.Header.Set("Authorization", "Bearer "+adminToken)
	emptyRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(emptyRR, emptyReq)
	if emptyRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty upload, got %d", emptyRR.Code)
	}

	// 5. Unsupported file type (text file) -> 400 Bad Request
	textReq, _ := createMultipartRequest("/api/upload/image", "file", "test.txt", []byte("Plain text content not an image"))
	textReq.Header.Set("Authorization", "Bearer "+adminToken)
	textRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(textRR, textReq)
	if textRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for text file upload, got %d", textRR.Code)
	}

	// 6. Valid PNG Upload -> 200 OK
	validReq, _ := createMultipartRequest("/api/upload/image", "file", "featured.png", samplePNGBytes)
	validReq.Header.Set("Authorization", "Bearer "+adminToken)
	validRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(validRR, validReq)
	if validRR.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid image upload, got %d: %s", validRR.Code, validRR.Body.String())
	}

	var res struct {
		SecureURL string `json:"secure_url"`
		PublicID  string `json:"public_id"`
	}
	if err := json.Unmarshal(validRR.Body.Bytes(), &res); err != nil {
		t.Fatalf("invalid json response from upload/image: %v", err)
	}
	if res.SecureURL == "" || res.PublicID == "" {
		t.Errorf("expected non-empty secure_url and public_id, got %+v", res)
	}

	// 7. Storage failure -> 500 Internal Error
	origStorage := srv.Storage
	defer func() { srv.Storage = origStorage }()

	srv.Storage = &mockStorageUploader{shouldFail: true}
	failReq, _ := createMultipartRequest("/api/upload/image", "file", "featured.png", samplePNGBytes)
	failReq.Header.Set("Authorization", "Bearer "+adminToken)
	failRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(failRR, failReq)
	if failRR.Code != http.StatusInternalServerError {
		t.Errorf("expected 500 for storage failure, got %d", failRR.Code)
	}
}

// ============================================================================
// 2. TestUploadPatientAvatar
// ============================================================================

func TestUploadPatientAvatar(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	ctx := context.Background()
	patUUID := uuid.New().String()
	email := fmt.Sprintf("avatar_pat_%s@test.local", patUUID[:8])
	patient := &models.Patient{
		ID:        patUUID,
		PatientID: strPtr("PT-" + patUUID[:8]),
		Name:      "Ada Lovelace",
		Email:     &email,
		Phone:     strPtr("9876543210"),
		Password:  "PatientPass123!",
	}
	_, err := srv.Repo.CreatePatient(ctx, patient, "system")
	if err != nil {
		t.Fatalf("failed to create patient: %v", err)
	}

	patientToken, err := srv.TokenManager.GenerateToken(patient.ID, email, patient.Name, models.RolePatient, nil)
	if err != nil {
		t.Fatalf("failed to generate patient token: %v", err)
	}

	// 1. Unauthenticated -> 401
	unauthReq, _ := createMultipartRequest("/api/upload/patient-avatar", "file", "avatar.png", samplePNGBytes)
	unauthRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(unauthRR, unauthReq)
	if unauthRR.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated avatar upload, got %d", unauthRR.Code)
	}

	// 2. Incorrect Role (Doctor) -> 401
	_, _, docToken := createTestUserWithRole(t, models.RoleDoctor, "DocPass123!")
	docReq, _ := createMultipartRequest("/api/upload/patient-avatar", "file", "avatar.png", samplePNGBytes)
	docReq.Header.Set("Authorization", "Bearer "+docToken)
	docRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(docRR, docReq)
	if docRR.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for doctor avatar upload, got %d", docRR.Code)
	}

	// 3. Non-image file -> 400 Bad Request ("Only images are allowed")
	txtReq, _ := createMultipartRequest("/api/upload/patient-avatar", "file", "avatar.txt", []byte("plain text not image"))
	txtReq.Header.Set("Authorization", "Bearer "+patientToken)
	txtRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(txtRR, txtReq)
	if txtRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for non-image avatar, got %d: %s", txtRR.Code, txtRR.Body.String())
	}

	// 4. Oversized file (>2 MB) -> 400 Bad Request
	largeData := make([]byte, 2*1024*1024+1024)
	copy(largeData, samplePNGBytes)
	largeReq, _ := createMultipartRequest("/api/upload/patient-avatar", "file", "large.png", largeData)
	largeReq.Header.Set("Authorization", "Bearer "+patientToken)
	largeRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(largeRR, largeReq)
	if largeRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for oversized avatar, got %d", largeRR.Code)
	}

	// Verify patient profile was NOT updated by invalid attempts
	pCheck, _ := srv.Repo.GetPatientByID(ctx, patient.ID, "system")
	if pCheck.ProfileImageURL != nil && *pCheck.ProfileImageURL != "" {
		t.Errorf("expected ProfileImageURL to remain empty after failed uploads, got %s", *pCheck.ProfileImageURL)
	}

	// 5. Valid avatar upload -> 200 OK and DB profile updated
	validReq, _ := createMultipartRequest("/api/upload/patient-avatar", "file", "avatar.png", samplePNGBytes)
	validReq.Header.Set("Authorization", "Bearer "+patientToken)
	validRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(validRR, validReq)
	if validRR.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid avatar upload, got %d: %s", validRR.Code, validRR.Body.String())
	}

	var res struct {
		SecureURL string `json:"secure_url"`
		PublicID  string `json:"public_id"`
	}
	if err := json.Unmarshal(validRR.Body.Bytes(), &res); err != nil {
		t.Fatalf("invalid json response from avatar upload: %v", err)
	}
	if res.SecureURL == "" {
		t.Errorf("expected valid secure_url, got empty")
	}

	// Verify profileImageUrl was updated in database
	pUpdated, _ := srv.Repo.GetPatientByID(ctx, patient.ID, "system")
	if pUpdated.ProfileImageURL == nil || *pUpdated.ProfileImageURL != res.SecureURL {
		t.Errorf("expected ProfileImageURL in DB to match %s, got %+v", res.SecureURL, pUpdated.ProfileImageURL)
	}
}

// ============================================================================
// 3. TestPatientUpload
// ============================================================================

func TestPatientUpload(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	ctx := context.Background()
	patUUID := uuid.New().String()
	email := fmt.Sprintf("upload_pat_%s@test.local", patUUID[:8])
	patient := &models.Patient{
		ID:        patUUID,
		PatientID: strPtr("PT-" + patUUID[:8]),
		Name:      "Florence Nightingale",
		Email:     &email,
		Phone:     strPtr("9876543210"),
		Password:  "PatientPass123!",
	}
	_, err := srv.Repo.CreatePatient(ctx, patient, "system")
	if err != nil {
		t.Fatalf("failed to create patient: %v", err)
	}

	patientToken, err := srv.TokenManager.GenerateToken(patient.ID, email, patient.Name, models.RolePatient, nil)
	if err != nil {
		t.Fatalf("failed to generate patient token: %v", err)
	}

	// 1. Unauthenticated -> 401
	unauthReq, _ := createMultipartRequest("/api/patient/upload", "file", "report.pdf", samplePDFBytes)
	unauthRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(unauthRR, unauthReq)
	if unauthRR.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated patient upload, got %d", unauthRR.Code)
	}

	// 2. Invalid file type (plain text) -> 400 Bad Request
	txtReq, _ := createMultipartRequest("/api/patient/upload", "file", "notes.txt", []byte("plain text notes"))
	txtReq.Header.Set("Authorization", "Bearer "+patientToken)
	txtRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(txtRR, txtReq)
	if txtRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for invalid file type, got %d", txtRR.Code)
	}

	// 3. Valid PDF Upload -> 200 OK
	pdfReq, _ := createMultipartRequest("/api/patient/upload", "file", "biopsy_report.pdf", samplePDFBytes)
	pdfReq.Header.Set("Authorization", "Bearer "+patientToken)
	pdfRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(pdfRR, pdfReq)
	if pdfRR.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid PDF report upload, got %d: %s", pdfRR.Code, pdfRR.Body.String())
	}

	var res struct {
		SecureURL        string `json:"secure_url"`
		PublicID         string `json:"public_id"`
		OriginalFilename string `json:"original_filename"`
		Format           string `json:"format"`
		Bytes            int    `json:"bytes"`
	}
	if err := json.Unmarshal(pdfRR.Body.Bytes(), &res); err != nil {
		t.Fatalf("invalid json response from patient upload: %v", err)
	}
	if res.SecureURL == "" || res.OriginalFilename != "biopsy_report.pdf" {
		t.Errorf("unexpected patient upload response: %+v", res)
	}

	// 4. Valid PNG Upload -> 200 OK
	pngReq, _ := createMultipartRequest("/api/patient/upload", "file", "scan.png", samplePNGBytes)
	pngReq.Header.Set("Authorization", "Bearer "+patientToken)
	pngRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(pngRR, pngReq)
	if pngRR.Code != http.StatusOK {
		t.Errorf("expected 200 for valid PNG upload, got %d: %s", pngRR.Code, pngRR.Body.String())
	}
}

// ============================================================================
// 4. TestPatientUploadPrescription
// ============================================================================

func TestPatientUploadPrescription(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	ctx := context.Background()
	patUUID := uuid.New().String()
	email := fmt.Sprintf("rx_pat_%s@test.local", patUUID[:8])
	patient := &models.Patient{
		ID:        patUUID,
		PatientID: strPtr("PT-" + patUUID[:8]),
		Name:      "Rosalind Franklin",
		Email:     &email,
		Phone:     strPtr("9876543210"),
		Password:  "PatientPass123!",
	}
	_, err := srv.Repo.CreatePatient(ctx, patient, "system")
	if err != nil {
		t.Fatalf("failed to create patient: %v", err)
	}

	patientToken, err := srv.TokenManager.GenerateToken(patient.ID, email, patient.Name, models.RolePatient, nil)
	if err != nil {
		t.Fatalf("failed to generate patient token: %v", err)
	}

	// 1. Unauthenticated -> 401
	unauthReq := httptest.NewRequest(http.MethodPost, "/api/patient/upload-prescription", bytes.NewReader([]byte(`{}`)))
	unauthReq.Header.Set("Content-Type", "application/json")
	unauthRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(unauthRR, unauthReq)
	if unauthRR.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated upload-prescription, got %d", unauthRR.Code)
	}

	// 2. Missing required fields -> 400 Bad Request
	badReq := httptest.NewRequest(http.MethodPost, "/api/patient/upload-prescription", bytes.NewReader([]byte(`{"patientName":""}`)))
	badReq.Header.Set("Authorization", "Bearer "+patientToken)
	badReq.Header.Set("Content-Type", "application/json")
	badRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(badRR, badReq)
	if badRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for missing fields, got %d", badRR.Code)
	}

	// 3. Disallowed SSRF Target (Loopback / Private) -> 400 Bad Request
	ssrfPayload := map[string]any{
		"patientName":          "Rosalind Franklin",
		"age":                  42,
		"gender":               "female",
		"prescriptionImageUrl": "http://127.0.0.1:8080/internal-prescription.jpg",
	}
	ssrfBytes, _ := json.Marshal(ssrfPayload)
	ssrfReq := httptest.NewRequest(http.MethodPost, "/api/patient/upload-prescription", bytes.NewReader(ssrfBytes))
	ssrfReq.Header.Set("Authorization", "Bearer "+patientToken)
	ssrfReq.Header.Set("Content-Type", "application/json")
	ssrfRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(ssrfRR, ssrfReq)
	if ssrfRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for SSRF disallowed URL, got %d: %s", ssrfRR.Code, ssrfRR.Body.String())
	}

	// 4. Valid Request with Mock OCR -> 200 OK & DB Persistence
	origOCR := srv.OCRClient
	defer func() { srv.OCRClient = origOCR }()

	srv.OCRClient = &mockOCRClient{
		shouldFail: false,
		replyText:  "Rx: Cisplatin 50mg/m2 IV Day 1. Radiation 50Gy in 25 fractions.",
	}

	validPayload := map[string]any{
		"patientName":          "Rosalind Franklin",
		"age":                  "42",
		"gender":               "female",
		"weight":               "58.5",
		"knownDiseases":        "None",
		"additionalNotes":      "Cycle 1 start",
		"prescriptionImageUrl": "https://res.cloudinary.com/demo/image/upload/sample.jpg",
	}
	validBytes, _ := json.Marshal(validPayload)
	validReq := httptest.NewRequest(http.MethodPost, "/api/patient/upload-prescription", bytes.NewReader(validBytes))
	validReq.Header.Set("Authorization", "Bearer "+patientToken)
	validReq.Header.Set("Content-Type", "application/json")
	validRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(validRR, validReq)

	if validRR.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid upload-prescription, got %d: %s", validRR.Code, validRR.Body.String())
	}

	var res struct {
		Success   bool   `json:"success"`
		HistoryID string `json:"historyId"`
	}
	if err := json.Unmarshal(validRR.Body.Bytes(), &res); err != nil {
		t.Fatalf("invalid json response: %v", err)
	}
	if !res.Success || res.HistoryID == "" {
		t.Fatalf("expected success true and valid historyId, got %+v", res)
	}

	// Verify database persistence of history record
	history, err := srv.Repo.GetPatientHistoryByID(ctx, res.HistoryID)
	if err != nil {
		t.Fatalf("failed to retrieve saved history: %v", err)
	}
	if history.PatientID != patient.ID {
		t.Errorf("expected patientId %s, got %s", patient.ID, history.PatientID)
	}
	if history.SubmissionType != models.SubmissionPrescriptionUpload {
		t.Errorf("expected submissionType prescription_upload, got %s", history.SubmissionType)
	}
	if history.OCRRawExtractedText == nil || *history.OCRRawExtractedText != "Rx: Cisplatin 50mg/m2 IV Day 1. Radiation 50Gy in 25 fractions." {
		t.Errorf("unexpected OCR text in DB: %+v", history.OCRRawExtractedText)
	}
}

// ============================================================================
// 5. TestPatientAnalyzeDirect
// ============================================================================

func TestPatientAnalyzeDirect(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	ctx := context.Background()
	patUUID := uuid.New().String()
	email := fmt.Sprintf("analyze_pat_%s@test.local", patUUID[:8])
	patient := &models.Patient{
		ID:        patUUID,
		PatientID: strPtr("PT-" + patUUID[:8]),
		Name:      "Lise Meitner",
		Email:     &email,
		Phone:     strPtr("9876543210"),
		Password:  "PatientPass123!",
	}
	_, err := srv.Repo.CreatePatient(ctx, patient, "system")
	if err != nil {
		t.Fatalf("failed to create patient: %v", err)
	}

	patientToken, err := srv.TokenManager.GenerateToken(patient.ID, email, patient.Name, models.RolePatient, nil)
	if err != nil {
		t.Fatalf("failed to generate patient token: %v", err)
	}

	// 1. Unauthenticated -> 401
	unauthReq := httptest.NewRequest(http.MethodPost, "/api/patient/analyze", bytes.NewReader([]byte(`{"url":"https://example.com/test.jpg"}`)))
	unauthReq.Header.Set("Content-Type", "application/json")
	unauthRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(unauthRR, unauthReq)
	if unauthRR.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated analyze, got %d", unauthRR.Code)
	}

	// 2. Invalid URL -> 400 Bad Request
	badReq := httptest.NewRequest(http.MethodPost, "/api/patient/analyze", bytes.NewReader([]byte(`{"url":"not-a-url"}`)))
	badReq.Header.Set("Authorization", "Bearer "+patientToken)
	badReq.Header.Set("Content-Type", "application/json")
	badRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(badRR, badReq)
	if badRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for bad url, got %d", badRR.Code)
	}

	// 3. Disallowed SSRF Target -> 400 Bad Request
	ssrfReq := httptest.NewRequest(http.MethodPost, "/api/patient/analyze", bytes.NewReader([]byte(`{"url":"http://169.254.169.254/latest/meta-data/"}`)))
	ssrfReq.Header.Set("Authorization", "Bearer "+patientToken)
	ssrfReq.Header.Set("Content-Type", "application/json")
	ssrfRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(ssrfRR, ssrfReq)
	if ssrfRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for SSRF metadata url, got %d", ssrfRR.Code)
	}

	// 4. Mock Gemini Client test
	origGemini := srv.GeminiClient
	defer func() { srv.GeminiClient = origGemini }()

	srv.GeminiClient = &mockGeminiClient{
		shouldFailDocs: false,
		docsResult: &gemini.MedicalDocumentAnalysisResult{
			DrugExtracts:         []string{"Doxorubicin", "Cyclophosphamide"},
			DiagnosticProcedures: []string{"Echocardiogram", "CBC"},
			SurgicalRadiation:    []string{"Port-a-cath insertion"},
		},
	}

	// To avoid actual outbound HTTP network calls during test, we test that an unreachable public URL returns 500 safely
	unreachableReq := httptest.NewRequest(http.MethodPost, "/api/patient/analyze", bytes.NewReader([]byte(`{"url":"https://198.51.100.1/test.jpg"}`)))
	unreachableReq.Header.Set("Authorization", "Bearer "+patientToken)
	unreachableReq.Header.Set("Content-Type", "application/json")
	unreachableRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(unreachableRR, unreachableReq)
	// Must fail safely with 500 error envelope
	if unreachableRR.Code != http.StatusInternalServerError && unreachableRR.Code != http.StatusBadRequest {
		t.Errorf("expected 500 or 400 for unreachable test url, got %d: %s", unreachableRR.Code, unreachableRR.Body.String())
	}
}
