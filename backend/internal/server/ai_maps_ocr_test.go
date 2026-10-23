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
	"healcancer/backend/internal/chatbot"
	"healcancer/backend/internal/gemini"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/ocr"
	"healcancer/backend/internal/places"
)

// ============================================================================
// 1. POST /api/maps/nearby-places Tests
// ============================================================================

type mockPlacesClient struct {
	shouldFail bool
	resp       *places.PlacesResponse
}

func (m *mockPlacesClient) SearchNearby(ctx context.Context, lat, lng float64, placeType string) (*places.PlacesResponse, error) {
	if m.shouldFail {
		return nil, fmt.Errorf("upstream Google Places rate limit exceeded")
	}
	return m.resp, nil
}

func TestMapsNearbyPlaces(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	patientID := uuid.New().String()
	patientToken, err := srv.TokenManager.GenerateToken(patientID, "patient_maps@test.local", "Test Patient", models.RolePatient, nil)
	if err != nil {
		t.Fatalf("failed to generate patient token: %v", err)
	}

	_, _, doctorToken := createTestUserWithRole(t, models.RoleDoctor, "DoctorPass123!")

	// 1. Role Enforcement: Unauthenticated and Non-Patient -> 401
	unauthReq := httptest.NewRequest(http.MethodPost, "/api/maps/nearby-places", bytes.NewReader([]byte(`{"lat":12.97,"lng":77.59}`)))
	unauthReq.Header.Set("Content-Type", "application/json")
	unauthRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(unauthRR, unauthReq)
	if unauthRR.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated nearby-places, got %d", unauthRR.Code)
	}

	docReq := httptest.NewRequest(http.MethodPost, "/api/maps/nearby-places", bytes.NewReader([]byte(`{"lat":12.97,"lng":77.59}`)))
	docReq.Header.Set("Authorization", "Bearer "+doctorToken)
	docReq.Header.Set("Content-Type", "application/json")
	docRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(docRR, docReq)
	if docRR.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for doctor accessing patient nearby-places, got %d", docRR.Code)
	}

	// 2. Validation: Invalid or Out-of-Range Coordinates -> 400
	badCoords := []string{
		`{"lat": 95.0, "lng": 77.0}`,
		`{"lat": -95.0, "lng": 77.0}`,
		`{"lat": 12.0, "lng": 195.0}`,
		`{"lat": 12.0, "lng": -195.0}`,
		`{"lat": null, "lng": 77.0}`,
		`{}`,
	}
	for _, bc := range badCoords {
		r := httptest.NewRequest(http.MethodPost, "/api/maps/nearby-places", bytes.NewReader([]byte(bc)))
		r.Header.Set("Authorization", "Bearer "+patientToken)
		r.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		srv.Router.ServeHTTP(w, r)
		if w.Code != http.StatusBadRequest {
			t.Errorf("expected 400 for bad coords %s, got %d", bc, w.Code)
		}
	}

	// 3. Successful Search with Mocked Provider -> 200
	origPlaces := srv.PlacesClient
	defer func() { srv.PlacesClient = origPlaces }()

	mockResp := &places.PlacesResponse{
		Places: []places.PlaceItem{
			{
				ID:       "place-1",
				Name:     "City Oncology Hospital",
				Address:  "123 Healthcare Ave",
				Location: places.Location{Lat: 12.9716, Lng: 77.5946},
				Rating:   4.8,
				Distance: 1.25,
				Type:     "hospital",
			},
		},
	}
	srv.PlacesClient = &mockPlacesClient{shouldFail: false, resp: mockResp}

	validReq := httptest.NewRequest(http.MethodPost, "/api/maps/nearby-places", bytes.NewReader([]byte(`{"lat":12.9716,"lng":77.5946,"type":"hospital"}`)))
	validReq.Header.Set("Authorization", "Bearer "+patientToken)
	validReq.Header.Set("Content-Type", "application/json")
	validRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(validRR, validReq)

	if validRR.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid places query, got %d: %s", validRR.Code, validRR.Body.String())
	}

	var parsedResp places.PlacesResponse
	if err := json.Unmarshal(validRR.Body.Bytes(), &parsedResp); err != nil {
		t.Fatalf("invalid json from nearby-places: %v", err)
	}
	if len(parsedResp.Places) != 1 || parsedResp.Places[0].Name != "City Oncology Hospital" {
		t.Errorf("unexpected places payload: %+v", parsedResp)
	}

	// 4. Upstream Failure -> returns 500 without leaking private keys
	srv.PlacesClient = &mockPlacesClient{shouldFail: true}
	errReq := httptest.NewRequest(http.MethodPost, "/api/maps/nearby-places", bytes.NewReader([]byte(`{"lat":12.9716,"lng":77.5946}`)))
	errReq.Header.Set("Authorization", "Bearer "+patientToken)
	errReq.Header.Set("Content-Type", "application/json")
	errRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(errRR, errReq)

	if errRR.Code != http.StatusInternalServerError {
		t.Errorf("expected 500 for upstream failure, got %d", errRR.Code)
	}
	if strings.Contains(errRR.Body.String(), "key=") {
		t.Errorf("security invariant violated: API key exposed in error response")
	}
}

// ============================================================================
// 2. POST /api/ai/analyze-reports Tests
// ============================================================================

type mockGeminiClient struct {
	shouldFailReport  bool
	reportResult      *gemini.ReportAnalysisResult
	shouldFailHistory bool
	historyResult     *gemini.HistoryAnalysisResult
	shouldFailDocs    bool
	docsResult        *gemini.MedicalDocumentAnalysisResult
}

func (m *mockGeminiClient) AnalyzeReports(ctx context.Context, patientContext map[string]any) (*gemini.ReportAnalysisResult, error) {
	if m.shouldFailReport {
		return nil, fmt.Errorf("gemini quota exceeded")
	}
	return m.reportResult, nil
}

func (m *mockGeminiClient) AnalyzeHistory(ctx context.Context, ocrText string) (*gemini.HistoryAnalysisResult, error) {
	if m.shouldFailHistory {
		return nil, fmt.Errorf("gemini context deadline exceeded")
	}
	return m.historyResult, nil
}

func (m *mockGeminiClient) AnalyzeMedicalDocuments(ctx context.Context, fileData []byte, mimeType string) (*gemini.MedicalDocumentAnalysisResult, error) {
	if m.shouldFailDocs {
		return nil, fmt.Errorf("gemini document analysis failed")
	}
	return m.docsResult, nil
}

func TestAIAnalyzeReports(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	ctx := context.Background()

	// 1. Create a test patient with history
	patUUID := uuid.New().String()
	patientEmail := fmt.Sprintf("ai_pat_%s@test.local", patUUID[:8])
	patient := &models.Patient{
		ID:        patUUID,
		PatientID: strPtr("PT-" + patUUID[:8]),
		Name:      "Grace Hopper",
		Email:     &patientEmail,
		Phone:     strPtr("9876543210"),
		Password:  "TestPass123!",
	}
	_, err := srv.Repo.CreatePatient(ctx, patient, "system")
	if err != nil {
		t.Fatalf("failed to create patient: %v", err)
	}

	patientToken, err := srv.TokenManager.GenerateToken(patient.ID, patientEmail, patient.Name, models.RolePatient, nil)
	if err != nil {
		t.Fatalf("failed to generate patient token: %v", err)
	}

	// Add risk assessment for this patient
	ra := &models.RiskAssessment{
		ID:                uuid.New().String(),
		Name:              patient.Name,
		Age:               48,
		Gender:            "female",
		Phone:             "9876543210",
		Bucket:            "moderate",
		Score:             intPtr(45),
		Reasons:           json.RawMessage(`["Family history"]`),
		RecommendedAction: "Consultation recommended",
		Email:             &patientEmail,
		Answers:           json.RawMessage(`{}`),
	}
	_, _ = srv.Repo.CreateRiskAssessment(ctx, ra)

	// Add patient history
	ocrText := "Chest X-ray: Clear lung fields. Blood tests: Normal WBC count."
	h := &models.PatientHistory{
		ID:                  uuid.New().String(),
		PatientID:           patient.ID,
		PatientName:         patient.Name,
		Age:                 48,
		Gender:              "female",
		SubmissionType:      models.SubmissionDiagnosed,
		Status:              models.HistoryPending,
		OCRRawExtractedText: &ocrText,
		PrescriptionFiles:   json.RawMessage(`[]`),
		CloudinaryURLs:      json.RawMessage(`[]`),
	}
	_, _ = srv.Repo.CreatePatientHistory(ctx, h, "system")

	// 2. Role Check: Doctor token should be rejected -> 401
	_, _, doctorToken := createTestUserWithRole(t, models.RoleDoctor, "DocPass123!")
	docReq := httptest.NewRequest(http.MethodPost, "/api/ai/analyze-reports", nil)
	docReq.Header.Set("Authorization", "Bearer "+doctorToken)
	docRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(docRR, docReq)
	if docRR.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for doctor calling analyze-reports, got %d", docRR.Code)
	}

	// 3. Successful Mock Analysis -> 200
	origGemini := srv.GeminiClient
	defer func() { srv.GeminiClient = origGemini }()

	srv.GeminiClient = &mockGeminiClient{
		shouldFailReport: false,
		reportResult: &gemini.ReportAnalysisResult{
			Summary:      "Your test indicators remain reassuringly stable.",
			Issues:       []string{"Slight fatigue reported"},
			Improvements: []string{"Blood count normalized"},
			RiskLevel:    "LOW",
			NextSteps:    []string{"Continue routine follow-up in 3 months"},
			Trends: gemini.TrendsData{
				HealthScore: []float64{82, 88},
				Dates:       []string{"2026-08-01", "2026-10-01"},
			},
		},
	}

	req := httptest.NewRequest(http.MethodPost, "/api/ai/analyze-reports", nil)
	req.Header.Set("Authorization", "Bearer "+patientToken)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for AI report analysis, got %d: %s", rr.Code, rr.Body.String())
	}

	var res gemini.ReportAnalysisResult
	if err := json.Unmarshal(rr.Body.Bytes(), &res); err != nil {
		t.Fatalf("invalid json response: %v", err)
	}
	if res.RiskLevel != "LOW" || res.Summary == "" {
		t.Errorf("unexpected AI report analysis payload: %+v", res)
	}

	// 4. Provider failure -> 500 without fabricating results
	srv.GeminiClient = &mockGeminiClient{shouldFailReport: true}
	errReq := httptest.NewRequest(http.MethodPost, "/api/ai/analyze-reports", nil)
	errReq.Header.Set("Authorization", "Bearer "+patientToken)
	errRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(errRR, errReq)

	if errRR.Code != http.StatusInternalServerError {
		t.Errorf("expected 500 on Gemini failure, got %d", errRR.Code)
	}
}

// ============================================================================
// 3. POST /api/ai/analyze-history Tests
// ============================================================================

func TestAIAnalyzeHistory(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	ctx := context.Background()

	// Create a doctor user
	_, _, doctorToken := createTestUserWithRole(t, models.RoleDoctor, "DoctorPass123!")
	_, _, nurseToken := createTestUserWithRole(t, models.RoleNurse, "NursePass123!")

	// Create a patient and history record with OCR text
	patUUID := uuid.New().String()
	patientEmail := fmt.Sprintf("pat_hist_%s@test.local", patUUID[:8])
	patient := &models.Patient{
		ID:        patUUID,
		PatientID: strPtr("PT-" + patUUID[:8]),
		Name:      "Marie Curie",
		Email:     &patientEmail,
		Phone:     strPtr("9876543210"),
		Password:  "TestPass123!",
	}
	_, err := srv.Repo.CreatePatient(ctx, patient, "system")
	if err != nil {
		t.Fatalf("failed to create patient: %v", err)
	}

	ocrText := "Dx: Invasive ductal carcinoma. Treatment: Doxorubicin 60mg/m2 IV. Cycle 1."
	history := &models.PatientHistory{
		ID:                  uuid.New().String(),
		PatientID:           patient.ID,
		PatientName:         patient.Name,
		Age:                 52,
		Gender:              "female",
		SubmissionType:      models.SubmissionDiagnosed,
		Status:              models.HistoryPending,
		OCRRawExtractedText: &ocrText,
		PrescriptionFiles:   json.RawMessage(`[]`),
		CloudinaryURLs:      json.RawMessage(`[]`),
	}
	createdHist, err := srv.Repo.CreatePatientHistory(ctx, history, "system")
	if err != nil {
		t.Fatalf("failed to create patient history: %v", err)
	}

	// 1. Role Check: Nurse -> 403 Forbidden
	rPayload := map[string]string{"historyId": createdHist.ID}
	rBody, _ := json.Marshal(rPayload)
	nurseReq := httptest.NewRequest(http.MethodPost, "/api/ai/analyze-history", bytes.NewReader(rBody))
	nurseReq.Header.Set("Authorization", "Bearer "+nurseToken)
	nurseReq.Header.Set("Content-Type", "application/json")
	nurseRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(nurseRR, nurseReq)
	if nurseRR.Code != http.StatusForbidden {
		t.Errorf("expected 403 for nurse calling analyze-history, got %d", nurseRR.Code)
	}

	// 2. Missing historyId -> 400
	badReq := httptest.NewRequest(http.MethodPost, "/api/ai/analyze-history", bytes.NewReader([]byte(`{"historyId":""}`)))
	badReq.Header.Set("Authorization", "Bearer "+doctorToken)
	badReq.Header.Set("Content-Type", "application/json")
	badRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(badRR, badReq)
	if badRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty historyId, got %d", badRR.Code)
	}

	// 3. Non-existent historyId -> 404
	fakeReq := httptest.NewRequest(http.MethodPost, "/api/ai/analyze-history", bytes.NewReader([]byte(fmt.Sprintf(`{"historyId":"%s"}`, uuid.New().String()))))
	fakeReq.Header.Set("Authorization", "Bearer "+doctorToken)
	fakeReq.Header.Set("Content-Type", "application/json")
	fakeRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(fakeRR, fakeReq)
	if fakeRR.Code != http.StatusNotFound {
		t.Errorf("expected 404 for non-existent historyId, got %d", fakeRR.Code)
	}

	// 4. Successful Mock History Analysis -> 200 and DB Persistence
	origGemini := srv.GeminiClient
	defer func() { srv.GeminiClient = origGemini }()

	srv.GeminiClient = &mockGeminiClient{
		shouldFailHistory: false,
		historyResult: &gemini.HistoryAnalysisResult{
			Summary: "Patient with invasive ductal carcinoma initiating adjuvant AC chemotherapy.",
			DrugExtracts: []map[string]any{
				{"name": "Doxorubicin", "dosage": "60mg/m2", "frequency": "IV Day 1", "duration": "Cycle 1"},
			},
			DiagnosticProcedures: []map[string]any{
				{"testName": "Biopsy", "result": "ER+, PR+, HER2-", "date": "2026-09-10"},
			},
			SurgicalRadiation: []map[string]any{},
		},
	}

	req := httptest.NewRequest(http.MethodPost, "/api/ai/analyze-history", bytes.NewReader(rBody))
	req.Header.Set("Authorization", "Bearer "+doctorToken)
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for AI history analysis, got %d: %s", rr.Code, rr.Body.String())
	}

	var res struct {
		Message string                       `json:"message"`
		Data    models.PatientHistoryDetails `json:"data"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &res); err != nil {
		t.Fatalf("invalid json response from analyze-history: %v", err)
	}
	if res.Message != "Analysis complete" || res.Data.HistoryID != history.ID {
		t.Errorf("unexpected analysis response: %+v", res)
	}

	// 5. Subsequent call for same historyId -> returns cached data
	cachedReq := httptest.NewRequest(http.MethodPost, "/api/ai/analyze-history", bytes.NewReader(rBody))
	cachedReq.Header.Set("Authorization", "Bearer "+doctorToken)
	cachedReq.Header.Set("Content-Type", "application/json")
	cachedRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(cachedRR, cachedReq)

	if cachedRR.Code != http.StatusOK {
		t.Fatalf("expected 200 for cached history analysis, got %d: %s", cachedRR.Code, cachedRR.Body.String())
	}
	if !strings.Contains(cachedRR.Body.String(), "Analysis retrieved from cache") {
		t.Errorf("expected cached analysis message, got: %s", cachedRR.Body.String())
	}
}

// ============================================================================
// 4. POST /api/chatbot Tests
// ============================================================================

type mockChatbotClient struct {
	shouldFail bool
	replyText  string
}

func (m *mockChatbotClient) SendMessage(ctx context.Context, message string, history []chatbot.ChatMessage) (*chatbot.ChatResponse, error) {
	if m.shouldFail {
		return nil, fmt.Errorf("openai rate limit")
	}
	return &chatbot.ChatResponse{Text: m.replyText}, nil
}

func TestAIChatbot(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	// 1. Missing message -> 400
	badReq := httptest.NewRequest(http.MethodPost, "/api/chatbot", bytes.NewReader([]byte(`{"message":""}`)))
	badReq.Header.Set("Content-Type", "application/json")
	badRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(badRR, badReq)
	if badRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty message in chatbot, got %d", badRR.Code)
	}

	// 2. Oversized message -> 400
	oversized := strings.Repeat("M", 4005)
	osPayload, _ := json.Marshal(map[string]string{"message": oversized})
	osReq := httptest.NewRequest(http.MethodPost, "/api/chatbot", bytes.NewReader(osPayload))
	osReq.Header.Set("Content-Type", "application/json")
	osRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(osRR, osReq)
	if osRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for oversized message, got %d", osRR.Code)
	}

	// 3. Successful conversation turn (Public access) -> 200
	origChatbot := srv.ChatbotClient
	defer func() { srv.ChatbotClient = origChatbot }()

	srv.ChatbotClient = &mockChatbotClient{
		shouldFail: false,
		replyText:  "Hello! I am Sakhi. It is always wise to discuss persistent cough with a doctor.",
	}

	payload := map[string]any{
		"message": "I have had a cough for 3 weeks",
		"history": []map[string]string{
			{"role": "user", "content": "Hello doctor"},
		},
	}
	body, _ := json.Marshal(payload)
	req := httptest.NewRequest(http.MethodPost, "/api/chatbot", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for chatbot endpoint, got %d: %s", rr.Code, rr.Body.String())
	}

	var resp struct {
		Text string `json:"text"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &resp); err != nil {
		t.Fatalf("invalid json from chatbot: %v", err)
	}
	if !strings.Contains(resp.Text, "Sakhi") {
		t.Errorf("expected assistant reply, got '%s'", resp.Text)
	}

	// 4. Upstream failure -> returns safe fallback message
	srv.ChatbotClient = &mockChatbotClient{shouldFail: true}
	errReq := httptest.NewRequest(http.MethodPost, "/api/chatbot", bytes.NewReader(body))
	errReq.Header.Set("Content-Type", "application/json")
	errRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(errRR, errReq)

	if errRR.Code != http.StatusInternalServerError {
		t.Errorf("expected 500 on chatbot failure, got %d", errRR.Code)
	}
	if !strings.Contains(errRR.Body.String(), "consulting a healthcare professional") {
		t.Errorf("expected fallback advice on chatbot error, got: %s", errRR.Body.String())
	}
}

// ============================================================================
// 5. POST /api/ocr Tests
// ============================================================================

type mockOCRClient struct {
	shouldFail bool
	replyText  string
}

func (m *mockOCRClient) ExtractTextFromImage(ctx context.Context, imageURL string) (*ocr.OCRResponse, error) {
	if m.shouldFail {
		return nil, fmt.Errorf("vision api timeout")
	}
	return &ocr.OCRResponse{Text: m.replyText}, nil
}

func TestVisionOCR(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	// 1. Missing imageUrl -> 400
	badReq := httptest.NewRequest(http.MethodPost, "/api/ocr", bytes.NewReader([]byte(`{"imageUrl":""}`)))
	badReq.Header.Set("Content-Type", "application/json")
	badRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(badRR, badReq)
	if badRR.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty imageUrl, got %d", badRR.Code)
	}

	// 2. Successful OCR Extraction -> 200
	origOCR := srv.OCRClient
	defer func() { srv.OCRClient = origOCR }()

	srv.OCRClient = &mockOCRClient{
		shouldFail: false,
		replyText:  "Patient: John Doe\nDiagnosis: Stage II Breast Cancer\nPrescription: Tamoxifen 20mg daily",
	}

	payload := map[string]string{
		"imageUrl": "https://example.com/prescription.jpg",
	}
	body, _ := json.Marshal(payload)
	req := httptest.NewRequest(http.MethodPost, "/api/ocr", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for OCR request, got %d: %s", rr.Code, rr.Body.String())
	}

	var resp struct {
		Text string `json:"text"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &resp); err != nil {
		t.Fatalf("invalid json from OCR: %v", err)
	}
	if !strings.Contains(resp.Text, "Tamoxifen") {
		t.Errorf("expected extracted text with Tamoxifen, got '%s'", resp.Text)
	}

	// 3. Upstream Failure -> returns 500
	srv.OCRClient = &mockOCRClient{shouldFail: true}
	errReq := httptest.NewRequest(http.MethodPost, "/api/ocr", bytes.NewReader(body))
	errReq.Header.Set("Content-Type", "application/json")
	errRR := httptest.NewRecorder()
	srv.Router.ServeHTTP(errRR, errReq)

	if errRR.Code != http.StatusInternalServerError {
		t.Errorf("expected 500 for OCR upstream failure, got %d", errRR.Code)
	}
}

func intPtr(i int) *int {
	return &i
}

func strPtr(s string) *string {
	return &s
}
