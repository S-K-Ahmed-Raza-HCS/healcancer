package server

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"github.com/google/uuid"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/locations"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
	"healcancer/backend/internal/risk"
)

// handleRiskMenSubmit handles POST /api/risk-men (Public).
func (s *Server) handleRiskMenSubmit(w http.ResponseWriter, r *http.Request) {
	s.processRiskAssessment(w, r, "MEN")
}

// handleRiskWomenSubmit handles POST /api/risk-women (Public).
func (s *Server) handleRiskWomenSubmit(w http.ResponseWriter, r *http.Request) {
	s.processRiskAssessment(w, r, "WOMEN")
}

// processRiskAssessment is the core clinical risk screening processor matching Next.js unified scoring.
func (s *Server) processRiskAssessment(w http.ResponseWriter, r *http.Request, gender string) {
	// Guard against oversized payload abuse
	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var req struct {
		Name    string         `json:"name"`
		Age     int            `json:"age"`
		Phone   string         `json:"phone"`
		Email   *string        `json:"email"`
		Country *string        `json:"country,omitempty"`
		State   *string        `json:"state,omitempty"`
		LGA     *string        `json:"lga,omitempty"`
		Program *string        `json:"program,omitempty"`
		Answers map[string]any `json:"answers"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	if strings.TrimSpace(req.Name) == "" || req.Age <= 0 || strings.TrimSpace(req.Phone) == "" || len(req.Answers) == 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	var countryPtr, statePtr, lgaPtr, programPtr *string
	if req.Country != nil && strings.TrimSpace(*req.Country) != "" {
		cTrim := strings.TrimSpace(*req.Country)
		if strings.EqualFold(cTrim, "Nigeria") {
			cTrim = "Nigeria"
		} else if strings.EqualFold(cTrim, "India") {
			cTrim = "India"
		}
		countryPtr = &cTrim
	}

	if countryPtr != nil && *countryPtr == "Nigeria" {
		rawState := ""
		if req.State != nil {
			rawState = *req.State
		}
		rawLGA := ""
		if req.LGA != nil {
			rawLGA = *req.LGA
		}
		canonState, canonLGA, locErr := locations.ValidateNigeriaLocation(rawState, rawLGA)
		if locErr != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{
				"error": "Please select a valid Nigerian State and Local Government Area (LGA)",
			})
			return
		}
		statePtr = &canonState
		lgaPtr = &canonLGA
	} else {
		if req.State != nil && strings.TrimSpace(*req.State) != "" {
			sTrim := strings.TrimSpace(*req.State)
			statePtr = &sTrim
		}
		if req.LGA != nil && strings.TrimSpace(*req.LGA) != "" {
			lTrim := strings.TrimSpace(*req.LGA)
			lgaPtr = &lTrim
		}
	}

	if req.Program != nil && strings.TrimSpace(*req.Program) != "" {
		pTrim := strings.TrimSpace(*req.Program)
		if len(pTrim) > 120 {
			pTrim = pTrim[:120]
		}
		programPtr = &pTrim
	}

	points := risk.MapAnswersToPoints(req.Answers)
	result := risk.CalculateUnifiedRisk(risk.ScoringInput{
		Gender: gender,
		Age:    req.Age,
		Points: points,
	})

	answersJSON, _ := json.Marshal(req.Answers)
	reasonsJSON, _ := json.Marshal(result.Reasons)
	triggerIDsJSON, _ := json.Marshal(result.TriggerQuestionIDs)

	assessment := &models.RiskAssessment{
		ID:                 uuid.New().String(),
		Name:               req.Name,
		Age:                req.Age,
		Phone:              req.Phone,
		Gender:             gender,
		Country:            countryPtr,
		State:              statePtr,
		LGA:                lgaPtr,
		Program:            programPtr,
		Answers:            answersJSON,
		TriggerQuestionIDs: triggerIDsJSON,
		Bucket:             string(result.Bucket),
		Score:              &result.Score,
		Reasons:            reasonsJSON,
		RecommendedAction:  result.RecommendedAction,
		Email:              req.Email,
		Status:             0, // Initial status: Not Contacted
	}

	if _, err := s.Repo.CreateRiskAssessment(r.Context(), assessment); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal server error"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"bucket":             result.Bucket,
		"score":              result.Score,
		"reasons":            result.Reasons,
		"triggerQuestionIds": result.TriggerQuestionIDs,
		"recommendedAction":  result.RecommendedAction,
	})
}

// handleNurseRiskAssessmentsList handles GET /api/nurse/risk-assessments (NURSE, ADMIN, SUPERADMIN).
func (s *Server) handleNurseRiskAssessmentsList(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}
	if claims.Role != models.RoleNurse && claims.Role != models.RoleAdmin && claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden: Nurse access required")
		return
	}

	assessments, err := s.Repo.ListRiskAssessmentsSorted(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Server Error")
		return
	}

	writeJSON(w, http.StatusOK, assessments)
}

// handleNurseUpdateRiskStatus handles PATCH/PUT /api/nurse/update-risk-status (NURSE, ADMIN, SUPERADMIN).
func (s *Server) handleNurseUpdateRiskStatus(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}
	if claims.Role != models.RoleNurse && claims.Role != models.RoleAdmin && claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden: Nurse access required")
		return
	}

	var req struct {
		RiskID *string `json:"riskId"`
		ID     *string `json:"id"`
		Status *int    `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid payload")
		return
	}

	targetID := ""
	if req.RiskID != nil && strings.TrimSpace(*req.RiskID) != "" {
		targetID = strings.TrimSpace(*req.RiskID)
	} else if req.ID != nil && strings.TrimSpace(*req.ID) != "" {
		targetID = strings.TrimSpace(*req.ID)
	}

	if targetID == "" || req.Status == nil || *req.Status < 0 || *req.Status > 2 {
		writeError(w, http.StatusBadRequest, "Invalid payload")
		return
	}

	actorID := claims.UserID
	updated, err := s.Repo.UpdateRiskAssessmentStatus(r.Context(), targetID, *req.Status, actorID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Record not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Server Error")
		return
	}

	writeJSON(w, http.StatusOK, updated)
}

// handleRiskActionStatusUpdate handles POST /api/actions/risk/update-status (Server Action parity).
func (s *Server) handleRiskActionStatusUpdate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeJSON(w, http.StatusUnauthorized, map[string]any{"success": false, "error": "Unauthorized"})
		return
	}
	if claims.Role != models.RoleNurse && claims.Role != models.RoleAdmin && claims.Role != models.RoleSuperAdmin {
		writeJSON(w, http.StatusForbidden, map[string]any{"success": false, "error": "Forbidden: Nurse access required"})
		return
	}

	var req struct {
		ID     string `json:"id"`
		Status *int   `json:"status"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.ID) == "" || req.Status == nil || *req.Status < 0 || *req.Status > 2 {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "error": "Invalid payload"})
		return
	}

	actorID := claims.UserID
	_, err := s.Repo.UpdateRiskAssessmentStatus(r.Context(), strings.TrimSpace(req.ID), *req.Status, actorID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{"success": false, "error": "Failed to update status"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"success": true})
}
