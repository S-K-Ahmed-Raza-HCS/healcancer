package server

import (
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/pdf"
	"healcancer/backend/internal/repository"
)

// PrescriptionTestItem models diagnostic/imaging test items in prescription requests.
type PrescriptionTestItem struct {
	ID          string `json:"id,omitempty"`
	Name        string `json:"name"`
	Category    string `json:"category"`
	Description string `json:"description"`
}

// GeneratePrescriptionRequest models the JSON payload for generatePrescription.
type GeneratePrescriptionRequest struct {
	RiskAssessmentID string                 `json:"riskAssessmentId"`
	Tests            []PrescriptionTestItem `json:"tests"`
	Notes            string                 `json:"notes,omitempty"`
	AudioBase64      string                 `json:"audioBase64,omitempty"`
}

// CreatePrescriptionActionRequest models the JSON payload for createPrescription.
type CreatePrescriptionActionRequest struct {
	RiskAssessmentID string                 `json:"riskAssessmentId"`
	Tests            []PrescriptionTestItem `json:"tests"`
	Diagnosis        *string                `json:"diagnosis,omitempty"`
	Medications      json.RawMessage        `json:"medications,omitempty"`
	Notes            string                 `json:"notes"`
	AudioURL         *string                `json:"audioUrl,omitempty"`
}

// PrescriptionResponse defines the JSON response structure for prescription generation.
type PrescriptionResponse struct {
	Success  bool   `json:"success"`
	PDFURL   string `json:"pdfUrl,omitempty"`
	AudioURL string `json:"audioUrl,omitempty"`
	RecordID string `json:"recordId,omitempty"`
	Error    string `json:"error,omitempty"`
}

// handleDoctorPrescriptionGenerate handles POST /api/doctor/prescription (HTTP route).
func (s *Server) handleDoctorPrescriptionGenerate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}
	if claims.Role != models.RoleDoctor && claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	var riskAssessmentID string
	var tests []PrescriptionTestItem
	var notes string
	var audioBytes []byte

	contentType := r.Header.Get("Content-Type")
	if strings.HasPrefix(contentType, "multipart/form-data") {
		// Limit multipart stream to 32 MB
		if err := r.ParseMultipartForm(32 << 20); err != nil {
			writeError(w, http.StatusBadRequest, "Failed to parse multipart form")
			return
		}
		riskAssessmentID = strings.TrimSpace(r.FormValue("riskAssessmentId"))
		notes = strings.TrimSpace(r.FormValue("notes"))

		testsJSON := r.FormValue("tests")
		if testsJSON != "" {
			if err := json.Unmarshal([]byte(testsJSON), &tests); err != nil {
				writeError(w, http.StatusBadRequest, "Invalid tests JSON format")
				return
			}
		}

		file, _, err := r.FormFile("audioFile")
		if err == nil && file != nil {
			defer file.Close()
			data, readErr := io.ReadAll(file)
			if readErr == nil && len(data) > 0 {
				audioBytes = data
			}
		}
	} else {
		// Fallback to JSON payload
		var jsonReq GeneratePrescriptionRequest
		if err := json.NewDecoder(r.Body).Decode(&jsonReq); err != nil {
			writeError(w, http.StatusBadRequest, "Invalid JSON request body")
			return
		}
		riskAssessmentID = strings.TrimSpace(jsonReq.RiskAssessmentID)
		tests = jsonReq.Tests
		notes = strings.TrimSpace(jsonReq.Notes)

		if jsonReq.AudioBase64 != "" {
			data, decodeErr := decodeAudioBase64(jsonReq.AudioBase64)
			if decodeErr == nil {
				audioBytes = data
			}
		}
	}

	if riskAssessmentID == "" || len(tests) == 0 {
		writeError(w, http.StatusBadRequest, "Missing required fields")
		return
	}

	resp, statusCode, err := s.executePrescriptionGeneration(r, riskAssessmentID, tests, notes, audioBytes, claims)
	if err != nil {
		writeError(w, statusCode, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, resp)
}

// handleDoctorPrescriptionAction handles POST /api/actions/doctor/generate-prescription (Server Action).
func (s *Server) handleDoctorPrescriptionAction(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeJSON(w, http.StatusOK, PrescriptionResponse{
			Success: false,
			Error:   "Unauthorized: Only doctors can finalize prescriptions",
		})
		return
	}
	if claims.Role != models.RoleDoctor && claims.Role != models.RoleSuperAdmin {
		writeJSON(w, http.StatusOK, PrescriptionResponse{
			Success: false,
			Error:   "Unauthorized: Only doctors can finalize prescriptions",
		})
		return
	}

	var req GeneratePrescriptionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusOK, PrescriptionResponse{
			Success: false,
			Error:   "Invalid request format",
		})
		return
	}

	if strings.TrimSpace(req.RiskAssessmentID) == "" {
		writeJSON(w, http.StatusOK, PrescriptionResponse{
			Success: false,
			Error:   "Risk assessment ID is required",
		})
		return
	}
	if len(req.Tests) == 0 {
		writeJSON(w, http.StatusOK, PrescriptionResponse{
			Success: false,
			Error:   "At least one diagnostic test is required to finalize the prescription.",
		})
		return
	}

	var audioBytes []byte
	if req.AudioBase64 != "" {
		data, err := decodeAudioBase64(req.AudioBase64)
		if err == nil {
			audioBytes = data
		}
	}

	resp, _, err := s.executePrescriptionGeneration(r, req.RiskAssessmentID, req.Tests, req.Notes, audioBytes, claims)
	if err != nil {
		writeJSON(w, http.StatusOK, PrescriptionResponse{
			Success: false,
			Error:   err.Error(),
		})
		return
	}

	writeJSON(w, http.StatusOK, resp)
}

// handleDoctorCreatePrescription handles POST /api/actions/doctor/create-prescription (Server Action).
func (s *Server) handleDoctorCreatePrescription(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeJSON(w, http.StatusOK, map[string]any{
			"success": false,
			"error":   "Unauthorized: Only doctors can create prescriptions",
		})
		return
	}
	if claims.Role != models.RoleDoctor && claims.Role != models.RoleSuperAdmin {
		writeJSON(w, http.StatusOK, map[string]any{
			"success": false,
			"error":   "Unauthorized: Only doctors can create prescriptions",
		})
		return
	}

	var req CreatePrescriptionActionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusOK, map[string]any{
			"success": false,
			"error":   "Invalid request payload",
		})
		return
	}

	if strings.TrimSpace(req.RiskAssessmentID) == "" || len(req.Tests) == 0 || strings.TrimSpace(req.Notes) == "" {
		writeJSON(w, http.StatusOK, map[string]any{
			"success": false,
			"error":   "Missing required fields (riskAssessmentId, tests, notes)",
		})
		return
	}

	// Resolve doctor user from User table
	doctorUser, err := s.Repo.GetUserByID(r.Context(), claims.UserID)
	if err != nil || doctorUser == nil {
		doctorUser, err = s.Repo.GetUserByEmail(r.Context(), claims.Email)
	}
	if err != nil || doctorUser == nil {
		writeJSON(w, http.StatusOK, map[string]any{
			"success": false,
			"error":   "Doctor account not found",
		})
		return
	}

	// Verify assessment exists
	assessment, err := s.Repo.GetRiskAssessmentByID(r.Context(), req.RiskAssessmentID)
	if err != nil || assessment == nil {
		writeJSON(w, http.StatusOK, map[string]any{
			"success": false,
			"error":   "Risk assessment not found",
		})
		return
	}

	testsJSON, err := json.Marshal(req.Tests)
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]any{
			"success": false,
			"error":   "Failed to encode tests",
		})
		return
	}

	audioURL := ""
	if req.AudioURL != nil {
		audioURL = *req.AudioURL
	}

	record := &models.PrescriptionRecord{
		RiskAssessmentID: req.RiskAssessmentID,
		DoctorID:         doctorUser.ID,
		PDFURL:           "",
		AudioURL:         audioURL,
		Tests:            json.RawMessage(testsJSON),
		Notes:            &req.Notes,
	}

	created, err := s.Repo.CreatePrescriptionRecord(r.Context(), record, claims.UserID)
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]any{
			"success": false,
			"error":   "Failed to create prescription",
		})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success":      true,
		"prescription": created,
	})
}

// executePrescriptionGeneration coordinates fetching patient/doctor, PDF generation, uploading, and saving.
func (s *Server) executePrescriptionGeneration(
	r *http.Request,
	riskAssessmentID string,
	tests []PrescriptionTestItem,
	notes string,
	audioBytes []byte,
	claims *auth.UserClaims,
) (*PrescriptionResponse, int, error) {
	ctx := r.Context()

	// 1. Fetch Risk Assessment
	assessment, err := s.Repo.GetRiskAssessmentByID(ctx, riskAssessmentID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, http.StatusNotFound, errors.New("Assessment not found")
		}
		return nil, http.StatusInternalServerError, errors.New("Failed to fetch risk assessment")
	}

	// 2. Resolve Doctor in User table
	doctorUser, err := s.Repo.GetUserByID(ctx, claims.UserID)
	if err != nil || doctorUser == nil {
		doctorUser, err = s.Repo.GetUserByEmail(ctx, claims.Email)
	}
	if err != nil || doctorUser == nil {
		return nil, http.StatusNotFound, errors.New("Doctor account not found")
	}

	doctorName := claims.Name
	if doctorUser.FirstName != nil {
		doctorName = *doctorUser.FirstName
		if doctorUser.LastName != nil && *doctorUser.LastName != "" {
			doctorName = fmt.Sprintf("%s %s", *doctorUser.FirstName, *doctorUser.LastName)
		}
	}
	qualification := "Oncologist"
	if doctorUser.Qualification != nil && *doctorUser.Qualification != "" {
		qualification = *doctorUser.Qualification
	}

	// 3. Prepare PDF input data
	var reasons []string
	if len(assessment.Reasons) > 0 && string(assessment.Reasons) != "null" {
		_ = json.Unmarshal(assessment.Reasons, &reasons)
	}

	var pdfTests []pdf.TestItem
	for _, t := range tests {
		pdfTests = append(pdfTests, pdf.TestItem{
			Name:         t.Name,
			Category:     t.Category,
			Instructions: t.Description,
		})
	}

	score := 0
	if assessment.Score != nil {
		score = *assessment.Score
	}

	pdfInput := pdf.PrescriptionInput{
		DoctorName:    doctorName,
		Qualification: qualification,
		PatientName:   assessment.Name,
		Age:           assessment.Age,
		Gender:        assessment.Gender,
		Phone:         assessment.Phone,
		Bucket:        assessment.Bucket,
		Score:         score,
		Reasons:       reasons,
		Tests:         pdfTests,
		Notes:         notes,
		IssuedDate:    time.Now().Format("02 Jan 2006"),
	}

	// 4. Generate native pure Go PDF via Maroto v2
	pdfBuffer, err := s.PDFService.GeneratePrescription(pdfInput)
	if err != nil {
		return nil, http.StatusInternalServerError, fmt.Errorf("PDF generation failed: %w", err)
	}
	if len(pdfBuffer) < 100 {
		return nil, http.StatusInternalServerError, errors.New("PDF generation produced an empty document")
	}

	// 5. Upload PDF via storage service
	timestamp := time.Now().Unix()
	pdfName := fmt.Sprintf("prescription-%s-%d.pdf", riskAssessmentID, timestamp)
	pdfURL, err := s.Storage.Upload(ctx, pdfBuffer, "prescriptions/pdf", pdfName, "raw")
	if err != nil {
		return nil, http.StatusInternalServerError, fmt.Errorf("PDF upload failed: %w", err)
	}

	// 6. Upload Audio if provided
	audioURL := ""
	if len(audioBytes) > 0 {
		audioName := fmt.Sprintf("doctor-audio-%s-%d.webm", riskAssessmentID, timestamp)
		uploadedAudioURL, uploadErr := s.Storage.Upload(ctx, audioBytes, "prescriptions/audio", audioName, "video")
		if uploadErr == nil {
			audioURL = uploadedAudioURL
		}
	}

	// 7. Persist record in database
	testsJSON, err := json.Marshal(tests)
	if err != nil {
		return nil, http.StatusInternalServerError, errors.New("Failed to serialize tests")
	}

	record := &models.PrescriptionRecord{
		RiskAssessmentID: riskAssessmentID,
		DoctorID:         doctorUser.ID,
		PDFURL:           pdfURL,
		AudioURL:         audioURL,
		Tests:            json.RawMessage(testsJSON),
		Notes:            &notes,
	}

	savedRecord, err := s.Repo.CreatePrescriptionRecord(ctx, record, claims.UserID)
	if err != nil {
		return nil, http.StatusInternalServerError, errors.New("Failed to save prescription record")
	}

	return &PrescriptionResponse{
		Success:  true,
		PDFURL:   pdfURL,
		AudioURL: audioURL,
		RecordID: savedRecord.ID,
	}, http.StatusOK, nil
}

// decodeAudioBase64 extracts raw binary from a data URL or raw base64 string.
func decodeAudioBase64(raw string) ([]byte, error) {
	parts := strings.Split(raw, ",")
	encoded := parts[0]
	if len(parts) > 1 {
		encoded = parts[1]
	}
	return base64.StdEncoding.DecodeString(strings.TrimSpace(encoded))
}
