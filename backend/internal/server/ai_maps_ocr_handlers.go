package server

import (
	"encoding/json"
	"errors"
	"math"
	"net/http"
	"strings"
	"time"

	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/chatbot"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/ocr"
	"healcancer/backend/internal/places"
	"healcancer/backend/internal/repository"
)

// ============================================================================
// 1. POST /api/maps/nearby-places
// ============================================================================

type nearbyPlacesRequest struct {
	Lat  *float64 `json:"lat"`
	Lng  *float64 `json:"lng"`
	Type string   `json:"type"`
}

func (s *Server) handleMapsNearbyPlaces(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	ctx, cancel := contextWithTimeout(r.Context(), 20*time.Second)
	defer cancel()

	var req nearbyPlacesRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid location"})
		return
	}

	if req.Lat == nil || req.Lng == nil ||
		math.IsNaN(*req.Lat) || math.IsInf(*req.Lat, 0) ||
		math.IsNaN(*req.Lng) || math.IsInf(*req.Lng, 0) ||
		*req.Lat < -90.0 || *req.Lat > 90.0 ||
		*req.Lng < -180.0 || *req.Lng > 180.0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid location"})
		return
	}

	if s.PlacesClient == nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Configuration error"})
		return
	}

	res, err := s.PlacesClient.SearchNearby(ctx, *req.Lat, *req.Lng, req.Type)
	if err != nil {
		if errors.Is(err, places.ErrMissingCredentials) {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Configuration error"})
			return
		}
		if errors.Is(err, places.ErrInvalidLocation) {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid location"})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal server error"})
		return
	}

	writeJSON(w, http.StatusOK, res)
}

// ============================================================================
// 2. POST /api/ai/analyze-reports
// ============================================================================

func (s *Server) handleAIAnalyzeReports(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	ctx, cancel := contextWithTimeout(r.Context(), 30*time.Second)
	defer cancel()

	// 1. Build patient comprehensive context
	patientContext, err := s.Repo.GetPatientComprehensiveContext(ctx, claims.UserID, claims.Email)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "Patient data not found"})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to retrieve patient records"})
		return
	}

	// 2. Call Gemini AI
	if s.GeminiClient == nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to generate AI analysis"})
		return
	}

	analysis, err := s.GeminiClient.AnalyzeReports(ctx, patientContext)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to generate AI analysis"})
		return
	}

	writeJSON(w, http.StatusOK, analysis)
}

// ============================================================================
// 3. POST /api/ai/analyze-history
// ============================================================================

type analyzeHistoryRequest struct {
	HistoryID string `json:"historyId"`
}

func (s *Server) handleAIAnalyzeHistory(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || (claims.Role != models.RoleDoctor && claims.Role != models.RoleSuperAdmin) {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	ctx, cancel := contextWithTimeout(r.Context(), 30*time.Second)
	defer cancel()

	var req analyzeHistoryRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.HistoryID) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "History ID is required"})
		return
	}
	historyID := strings.TrimSpace(req.HistoryID)

	// 1. Check if analysis already exists in cache
	existingDetails, err := s.Repo.GetPatientHistoryDetailsByHistoryID(ctx, historyID)
	if err == nil && existingDetails != nil {
		if existingDetails.Summary != nil && *existingDetails.Summary != "" {
			writeJSON(w, http.StatusOK, map[string]any{
				"message": "Analysis retrieved from cache",
				"data":    existingDetails,
			})
			return
		}
		// Summary was missing or empty, delete old details to re-analyze
		_ = s.Repo.DeletePatientHistoryDetailsByHistoryID(ctx, historyID)
	}

	// 2. Fetch OCR text from PatientHistory
	history, err := s.Repo.GetPatientHistoryByID(ctx, historyID)
	if err != nil || history == nil || history.OCRRawExtractedText == nil || strings.TrimSpace(*history.OCRRawExtractedText) == "" {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "No OCR text found to analyze"})
		return
	}

	// 3. Call Gemini
	if s.GeminiClient == nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{
			"error":   "Failed to analyze document",
			"details": "Gemini AI client not initialized",
		})
		return
	}

	structuredData, err := s.GeminiClient.AnalyzeHistory(ctx, *history.OCRRawExtractedText)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{
			"error":   "Failed to analyze document",
			"details": err.Error(),
		})
		return
	}

	// 4. Save to Database
	drugExtractsBytes, _ := json.Marshal(structuredData.DrugExtracts)
	diagnosticBytes, _ := json.Marshal(structuredData.DiagnosticProcedures)
	surgicalBytes, _ := json.Marshal(structuredData.SurgicalRadiation)

	summaryText := structuredData.Summary
	if summaryText == "" {
		summaryText = "No summary generated."
	}

	detailsModel := &models.PatientHistoryDetails{
		HistoryID:            historyID,
		DrugExtracts:         drugExtractsBytes,
		DiagnosticProcedures: diagnosticBytes,
		SurgicalRadiation:    surgicalBytes,
		Summary:              &summaryText,
	}

	savedDetails, err := s.Repo.CreatePatientHistoryDetails(ctx, detailsModel)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{
			"error":   "Failed to analyze document",
			"details": "Failed to persist analysis to database",
		})
		return
	}

	s.Repo.LogAudit("CREATE", "PatientHistoryDetails", savedDetails.ID, claims.UserID, map[string]any{
		"historyId": historyID,
	})

	writeJSON(w, http.StatusOK, map[string]any{
		"message": "Analysis complete",
		"data":    savedDetails,
	})
}

// ============================================================================
// 4. POST /api/chatbot
// ============================================================================

type chatbotRequest struct {
	Message string                `json:"message"`
	History []chatbot.ChatMessage `json:"history"`
}

func (s *Server) handleChatbot(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 25*time.Second)
	defer cancel()

	var req chatbotRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Message is required"})
		return
	}

	req.Message = strings.TrimSpace(req.Message)
	if req.Message == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Message is required"})
		return
	}

	if len(req.Message) > 4000 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Message exceeds maximum permitted length"})
		return
	}

	if s.ChatbotClient == nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "I’m here to help, but I recommend consulting a healthcare professional for this.",
		})
		return
	}

	resp, err := s.ChatbotClient.SendMessage(ctx, req.Message, req.History)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{
			"error": "I’m here to help, but I recommend consulting a healthcare professional for this.",
		})
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{
		"text": resp.Text,
	})
}

// ============================================================================
// 5. POST /api/ocr
// ============================================================================

type ocrRequest struct {
	ImageURL string `json:"imageUrl"`
}

func (s *Server) handleVisionOCR(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 30*time.Second)
	defer cancel()

	var req ocrRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing imageUrl"})
		return
	}

	req.ImageURL = strings.TrimSpace(req.ImageURL)
	if req.ImageURL == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing imageUrl"})
		return
	}

	if s.OCRClient == nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "OCR service not configured"})
		return
	}

	resp, err := s.OCRClient.ExtractTextFromImage(ctx, req.ImageURL)
	if err != nil {
		if errors.Is(err, ocr.ErrInvalidImageURL) {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid or insecure imageUrl"})
			return
		}
		if errors.Is(err, ocr.ErrImageTooLarge) {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Image exceeds maximum permitted size of 10MB"})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{
		"text": resp.Text,
	})
}
