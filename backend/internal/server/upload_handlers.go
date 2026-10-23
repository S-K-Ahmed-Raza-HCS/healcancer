package server

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/google/uuid"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
	"healcancer/backend/internal/storage"
)

const (
	maxGeneralImageSize = 10 * 1024 * 1024 // 10MB
	maxAvatarImageSize  = 2 * 1024 * 1024  // 2MB (strict parity with Next.js)
	maxPatientDocSize   = 10 * 1024 * 1024 // 10MB
)

// ============================================================================
// 1. POST /api/upload/image
// ============================================================================

func (s *Server) handleUploadImage(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}
	if claims.Role != models.RoleAdmin && claims.Role != models.RoleSuperAdmin {
		writeJSON(w, http.StatusForbidden, map[string]string{"error": "Forbidden"})
		return
	}

	// Restrict multipart body to maximum general image size + multipart header overhead
	r.Body = http.MaxBytesReader(w, r.Body, maxGeneralImageSize+512)
	if err := r.ParseMultipartForm(maxGeneralImageSize); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "File too large (max 10MB)"})
		return
	}

	file, header, err := r.FormFile("file")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "No file uploaded"})
		return
	}
	defer file.Close()

	data, err := io.ReadAll(file)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Error"})
		return
	}

	if len(data) == 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Uploaded file is empty"})
		return
	}
	if len(data) > maxGeneralImageSize {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "File too large (max 10MB)"})
		return
	}

	// Content-based MIME detection
	detectedMime := http.DetectContentType(data)
	allowedMimes := map[string]string{
		"image/jpeg": ".jpg",
		"image/png":  ".png",
		"image/webp": ".webp",
		"image/gif":  ".gif",
	}

	ext, ok := allowedMimes[detectedMime]
	if !ok {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Only image files (JPEG, PNG, WebP, GIF) are allowed"})
		return
	}

	safeFilename := fmt.Sprintf("%s%s", uuid.New().String(), ext)
	if header.Filename != "" {
		origExt := filepath.Ext(header.Filename)
		if origExt != "" {
			safeFilename = fmt.Sprintf("%s%s", uuid.New().String(), origExt)
		}
	}

	ctx, cancel := contextWithTimeout(r.Context(), 30*time.Second)
	defer cancel()

	result, err := s.Storage.UploadDetailed(ctx, data, "blog-featured-images", safeFilename, "image")
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Error"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{
		"secure_url": result.SecureURL,
		"public_id":  result.PublicID,
	})
}

// ============================================================================
// 2. POST /api/upload/patient-avatar
// ============================================================================

func (s *Server) handleUploadPatientAvatar(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	// 2MB limit enforcement
	r.Body = http.MaxBytesReader(w, r.Body, maxAvatarImageSize+512)
	if err := r.ParseMultipartForm(maxAvatarImageSize); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "File too large (max 2MB)"})
		return
	}

	file, header, err := r.FormFile("file")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "No file uploaded"})
		return
	}
	defer file.Close()

	data, err := io.ReadAll(file)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Error"})
		return
	}

	if len(data) == 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Uploaded file is empty"})
		return
	}
	if len(data) > maxAvatarImageSize {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "File too large (max 2MB)"})
		return
	}

	// Content-based MIME detection: must be an image
	detectedMime := http.DetectContentType(data)
	if !strings.HasPrefix(detectedMime, "image/") {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Only images are allowed"})
		return
	}

	ext := ".jpg"
	if header.Filename != "" {
		if fileExt := filepath.Ext(header.Filename); fileExt != "" {
			ext = fileExt
		}
	}
	safeFilename := fmt.Sprintf("avatar_%s%s", uuid.New().String(), ext)

	ctx, cancel := contextWithTimeout(r.Context(), 30*time.Second)
	defer cancel()

	result, err := s.Storage.UploadDetailed(ctx, data, "patient-profiles", safeFilename, "image")
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Error"})
		return
	}

	// Atomically update patient record in database using the authenticated identity
	_ = s.Repo.UpdatePatientAvatar(ctx, claims.UserID, result.SecureURL, claims.UserID)

	writeJSON(w, http.StatusOK, map[string]string{
		"secure_url": result.SecureURL,
		"public_id":  result.PublicID,
	})
}

// ============================================================================
// 3. POST /api/patient/upload
// ============================================================================

func (s *Server) handlePatientUpload(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxPatientDocSize+512)
	if err := r.ParseMultipartForm(maxPatientDocSize); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "File too large (max 10MB)"})
		return
	}

	file, header, err := r.FormFile("file")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "No file uploaded"})
		return
	}
	defer file.Close()

	data, err := io.ReadAll(file)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Error"})
		return
	}

	if len(data) == 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Uploaded file is empty"})
		return
	}
	if len(data) > maxPatientDocSize {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "File too large (max 10MB)"})
		return
	}

	// Validate file type (image or pdf)
	detectedMime := http.DetectContentType(data)
	isPDF := strings.HasPrefix(detectedMime, "application/pdf") || strings.HasPrefix(string(data[:min(len(data), 5)]), "%PDF-")
	isImage := detectedMime == "image/jpeg" || detectedMime == "image/png" || detectedMime == "image/webp"

	if !isPDF && !isImage {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid file type. Only Images and PDFs are allowed."})
		return
	}

	ext := ".bin"
	if isPDF {
		ext = ".pdf"
	} else if detectedMime == "image/png" {
		ext = ".png"
	} else if detectedMime == "image/webp" {
		ext = ".webp"
	} else if detectedMime == "image/jpeg" {
		ext = ".jpg"
	}

	safeFilename := fmt.Sprintf("%s%s", uuid.New().String(), ext)
	if header.Filename != "" {
		if fileExt := filepath.Ext(header.Filename); fileExt != "" {
			safeFilename = fmt.Sprintf("%s%s", uuid.New().String(), fileExt)
		}
	}

	ctx, cancel := contextWithTimeout(r.Context(), 30*time.Second)
	defer cancel()

	result, err := s.Storage.UploadDetailed(ctx, data, "patient-prescriptions", safeFilename, "auto")
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Error"})
		return
	}

	origFilename := header.Filename
	if origFilename == "" {
		origFilename = safeFilename
	}

	format := strings.TrimPrefix(ext, ".")
	if result.Format != "" {
		format = result.Format
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"secure_url":        result.SecureURL,
		"public_id":         result.PublicID,
		"original_filename": origFilename,
		"format":            format,
		"bytes":             len(data),
	})
}

// ============================================================================
// 4. POST /api/patient/upload-prescription
// ============================================================================

type uploadPrescriptionRequest struct {
	PatientName          string      `json:"patientName"`
	Age                  interface{} `json:"age"`
	Gender               string      `json:"gender"`
	Weight               interface{} `json:"weight,omitempty"`
	KnownDiseases        *string     `json:"knownDiseases,omitempty"`
	AdditionalNotes      *string     `json:"additionalNotes,omitempty"`
	PrescriptionImageURL string      `json:"prescriptionImageUrl"`
}

func (s *Server) handlePatientUploadPrescription(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized: Please sign in"})
		return
	}

	ctx, cancel := contextWithTimeout(r.Context(), 30*time.Second)
	defer cancel()

	var req uploadPrescriptionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
		return
	}

	patientName := strings.TrimSpace(req.PatientName)
	gender := strings.TrimSpace(req.Gender)
	prescriptionURL := strings.TrimSpace(req.PrescriptionImageURL)

	if patientName == "" || req.Age == nil || gender == "" || prescriptionURL == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	// Parse age
	var ageInt int
	switch v := req.Age.(type) {
	case float64:
		ageInt = int(v)
	case int:
		ageInt = v
	case string:
		parsed, err := strconv.Atoi(strings.TrimSpace(v))
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid age value"})
			return
		}
		ageInt = parsed
	default:
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid age value"})
		return
	}

	// Parse optional weight
	var weightFloat *float64
	if req.Weight != nil {
		switch v := req.Weight.(type) {
		case float64:
			weightFloat = &v
		case int:
			wf := float64(v)
			weightFloat = &wf
		case string:
			if strings.TrimSpace(v) != "" {
				parsed, err := strconv.ParseFloat(strings.TrimSpace(v), 64)
				if err == nil {
					weightFloat = &parsed
				}
			}
		}
	}

	// SSRF Protection: validate external prescription image URL
	if err := storage.ValidateURL(prescriptionURL); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid or disallowed prescription image URL"})
		return
	}

	// Verify authenticated Patient account exists
	patient, err := s.Repo.GetPatientByID(ctx, claims.UserID, claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "Patient account not found"})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	// 1. Extract text using OCR (resilient: proceed even if OCR fails, matching Next.js source)
	var ocrText string
	if s.OCRClient != nil {
		ocrResp, ocrErr := s.OCRClient.ExtractTextFromImage(ctx, prescriptionURL)
		if ocrErr == nil && ocrResp != nil {
			ocrText = ocrResp.Text
		}
	}

	// 2. Save/Update PatientHistory via Upsert
	history := &models.PatientHistory{
		ID:                   uuid.New().String(),
		PatientID:            patient.ID,
		PatientName:          patientName,
		Age:                  ageInt,
		Gender:               gender,
		Weight:               weightFloat,
		KnownDiseases:        req.KnownDiseases,
		AdditionalNotes:      req.AdditionalNotes,
		PrescriptionImageURL: &prescriptionURL,
		OCRRawExtractedText:  &ocrText,
		SubmissionType:       models.SubmissionPrescriptionUpload,
		Status:               models.HistoryPending,
		PrescriptionFiles:    json.RawMessage(`[]`),
		CloudinaryURLs:       json.RawMessage(`[]`),
	}

	savedHistory, err := s.Repo.UpsertPatientHistory(ctx, history, claims.UserID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to save prescription history"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success":   true,
		"historyId": savedHistory.ID,
	})
}

// ============================================================================
// 5. POST /api/patient/analyze
// ============================================================================

type analyzeDirectRequest struct {
	URL string `json:"url"`
}

func (s *Server) handlePatientAnalyze(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	ctx, cancel := contextWithTimeout(r.Context(), 45*time.Second)
	defer cancel()

	var req analyzeDirectRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.URL) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{
			"error": "Invalid URL",
			"details": map[string]any{
				"url": map[string]any{"_errors": []string{"Invalid url"}},
			},
		})
		return
	}

	targetURL := strings.TrimSpace(req.URL)

	// SSRF Protection: ensure target URL is safe and valid
	if err := storage.ValidateURL(targetURL); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{
			"error": "Invalid URL",
			"details": map[string]any{
				"url": map[string]any{"_errors": []string{"Destination URL is blocked or invalid"}},
			},
		})
		return
	}

	if s.GeminiClient == nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to analyze document"})
		return
	}

	// Fetch image/document with 10MB limit and safe HTTP client
	safeClient := storage.SafeHTTPClient(20 * time.Second)
	docBytes, mimeType, err := storage.FetchBoundedURL(ctx, safeClient, targetURL, maxPatientDocSize)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to analyze document"})
		return
	}

	analysisResult, err := s.GeminiClient.AnalyzeMedicalDocuments(ctx, docBytes, mimeType)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to analyze document"})
		return
	}

	writeJSON(w, http.StatusOK, analysisResult)
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}
