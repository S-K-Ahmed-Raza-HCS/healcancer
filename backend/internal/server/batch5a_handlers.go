package server

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
)

// DoctorTreatmentRequest defines the payload for creating a clinical treatment plan.
type DoctorTreatmentRequest struct {
	HistoryID    string          `json:"historyId"`
	PatientID    string          `json:"patientId"`
	Diagnosis    string          `json:"diagnosis"`
	Medications  json.RawMessage `json:"medications"`
	Notes        *string         `json:"notes,omitempty"`
	FollowUpDate *string         `json:"followUpDate,omitempty"`
}

// DoctorTreatmentResponse defines the response returned upon successful creation.
type DoctorTreatmentResponse struct {
	Message string `json:"message"`
	PlanID  string `json:"planId"`
}

// DoctorChangePasswordRequest defines the payload for updating a doctor's password.
type DoctorChangePasswordRequest struct {
	CurrentPassword *string `json:"currentPassword,omitempty"`
	NewPassword     string  `json:"newPassword"`
	ConfirmPassword string  `json:"confirmPassword"`
}

// handleDoctorTreatmentCreate handles POST /api/doctor/treatment.
func (s *Server) handleDoctorTreatmentCreate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}
	if claims.Role != models.RoleDoctor && claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	var req DoctorTreatmentRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid JSON request body")
		return
	}

	if strings.TrimSpace(req.HistoryID) == "" || strings.TrimSpace(req.PatientID) == "" || strings.TrimSpace(req.Diagnosis) == "" {
		writeError(w, http.StatusBadRequest, "Missing required fields")
		return
	}

	// Resolve the Doctor record to ensure foreign-key relational integrity
	doc, err := s.Repo.GetDoctorByID(r.Context(), claims.UserID)
	if err != nil {
		doc, err = s.Repo.GetDoctorByEmail(r.Context(), claims.Email)
	}
	if err != nil || doc == nil {
		writeError(w, http.StatusNotFound, "Doctor profile not found")
		return
	}

	// Validate medications JSON format
	medications := req.Medications
	if len(medications) == 0 || string(medications) == "null" {
		medications = json.RawMessage("[]")
	} else if !json.Valid(medications) {
		writeError(w, http.StatusBadRequest, "Invalid medications format")
		return
	}

	// Parse followUpDate if provided
	var followUpDate *time.Time
	if req.FollowUpDate != nil && strings.TrimSpace(*req.FollowUpDate) != "" {
		parsedDate, parseErr := parseDateFlexible(*req.FollowUpDate)
		if parseErr != nil {
			writeError(w, http.StatusBadRequest, "Invalid followUpDate format")
			return
		}
		followUpDate = &parsedDate
	}

	treatmentPlan := &models.TreatmentPlan{
		DoctorID:         doc.ID,
		PatientHistoryID: req.HistoryID,
		Diagnosis:        strings.TrimSpace(req.Diagnosis),
		Medications:      medications,
		Notes:            req.Notes,
		FollowUpDate:     followUpDate,
	}

	createdPlan, err := s.Repo.CreateTreatmentPlanWithHistoryStatus(r.Context(), treatmentPlan, strings.TrimSpace(req.PatientID), "in_review", claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrPatientMismatch) {
			writeError(w, http.StatusBadRequest, "Patient history does not match patient ID")
			return
		}
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Patient history not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Failed to create treatment plan")
		return
	}

	writeJSON(w, http.StatusOK, DoctorTreatmentResponse{
		Message: "Treatment plan created successfully",
		PlanID:  createdPlan.ID,
	})
}

// handleDoctorChangePassword handles POST /api/doctor/change-password.
func (s *Server) handleDoctorChangePassword(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}
	if claims.Role != models.RoleDoctor && claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	var req DoctorChangePasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid JSON request body")
		return
	}

	if req.NewPassword == "" || req.ConfirmPassword == "" {
		writeError(w, http.StatusBadRequest, "All fields are required")
		return
	}

	if req.NewPassword != req.ConfirmPassword {
		writeError(w, http.StatusBadRequest, "Passwords do not match")
		return
	}

	if len(req.NewPassword) < 6 {
		writeError(w, http.StatusBadRequest, "Password must be at least 6 characters")
		return
	}

	// Resolve the Doctor record strictly from authenticated identity
	doc, err := s.Repo.GetDoctorByID(r.Context(), claims.UserID)
	if err != nil {
		doc, err = s.Repo.GetDoctorByEmail(r.Context(), claims.Email)
	}
	if err != nil || doc == nil {
		writeError(w, http.StatusNotFound, "Doctor profile not found")
		return
	}

	// Enforce password policy:
	// If the doctor is in the forced first-login state (doc.MustChangePassword == true),
	// they can set their new password without currentPassword.
	// Otherwise (ordinary password change), currentPassword is strictly required.
	if !doc.MustChangePassword {
		if req.CurrentPassword == nil || strings.TrimSpace(*req.CurrentPassword) == "" {
			writeError(w, http.StatusBadRequest, "Current password is required")
			return
		}
	}

	// Verify current password if provided
	if req.CurrentPassword != nil && *req.CurrentPassword != "" {
		valid, vErr := s.Verifier.VerifyPassword(*req.CurrentPassword, doc.Password)
		if vErr != nil || !valid {
			writeError(w, http.StatusBadRequest, "Current password does not match")
			return
		}
	}

	// Hash new password using Argon2id
	hashedPassword, err := s.Verifier.HashPassword(req.NewPassword)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to update password")
		return
	}

	// Atomically update password in Doctor (and User if present) and clear mustChangePassword
	if err := s.Repo.UpdateDoctorPassword(r.Context(), doc.ID, doc.Email, hashedPassword); err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to update password")
		return
	}

	s.Repo.LogAudit("UPDATE_PASSWORD", "Doctor", doc.ID, claims.UserID, nil)

	writeJSON(w, http.StatusOK, map[string]string{
		"message": "Password updated successfully",
	})
}

// parseDateFlexible parses date strings in standard formats.
func parseDateFlexible(val string) (time.Time, error) {
	formats := []string{
		time.RFC3339Nano,
		time.RFC3339,
		"2006-01-02T15:04:05Z",
		"2006-01-02T15:04:05",
		"2006-01-02",
	}
	var lastErr error
	for _, layout := range formats {
		if t, err := time.Parse(layout, val); err == nil {
			return t, nil
		} else {
			lastErr = err
		}
	}
	return time.Time{}, lastErr
}
