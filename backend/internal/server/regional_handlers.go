package server

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
)

// canAccessRegional verifies that user is Foreign Admin, Superadmin, Admin, or Nurse.
func canAccessRegional(role models.Role) bool {
	return role == models.RoleForeignAdmin ||
		role == models.RoleSuperAdmin ||
		role == models.RoleAdmin ||
		role == models.RoleNurse
}

// handleRegionalRiskAssessmentsList handles GET /api/regional/risk-assessments.
func (s *Server) handleRegionalRiskAssessmentsList(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		if s.Config.Environment == "development" {
			claims = &auth.UserClaims{
				UserID: "dev_regional_admin",
				Role: models.RoleForeignAdmin,
			}
		} else {
			writeError(w, http.StatusUnauthorized, "Unauthorized")
			return
		}
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Regional Coordinator access required")
		return
	}

	query := r.URL.Query()
	country := strings.TrimSpace(query.Get("country"))

	// Strict Region Isolation for Foreign Admins:
	// A Regional Coordinator can only view records for their assigned region.
	if claims.Role == models.RoleForeignAdmin {
		var userCountry string
		if claims.Country != nil && *claims.Country != "" {
			userCountry = *claims.Country
		} else {
			if u, err := s.Repo.GetUserByID(r.Context(), claims.UserID); err == nil && u != nil && u.Country != nil {
				userCountry = *u.Country
			}
		}
		if userCountry != "" {
			country = userCountry
		}
	}
	bucket := strings.TrimSpace(query.Get("bucket"))
	search := strings.TrimSpace(query.Get("search"))

	var statusPtr *int
	if statusStr := query.Get("status"); statusStr != "" && statusStr != "ALL" {
		if st, err := strconv.Atoi(statusStr); err == nil {
			statusPtr = &st
		}
	}

	page := 1
	if p, err := strconv.Atoi(query.Get("page")); err == nil && p > 0 {
		page = p
	}

	limit := 20
	if l, err := strconv.Atoi(query.Get("limit")); err == nil && l > 0 && l <= 100 {
		limit = l
	}

	offset := (page - 1) * limit

	filter := repository.RegionalAssessmentsFilter{
		Country: country,
		Status:  statusPtr,
		Bucket:  bucket,
		Search:  search,
		Limit:   limit,
		Offset:  offset,
	}

	assessments, total, err := s.Repo.ListRegionalRiskAssessments(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to query regional assessments")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"data":  assessments,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

// handleRegionalRiskAssessmentByID handles GET /api/regional/risk-assessments/{id}.
func (s *Server) handleRegionalRiskAssessmentByID(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		if s.Config.Environment == "development" {
			claims = &auth.UserClaims{
				UserID: "dev_regional_admin",
				Role: models.RoleForeignAdmin,
			}
		} else {
			writeError(w, http.StatusUnauthorized, "Unauthorized")
			return
		}
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Regional Coordinator access required")
		return
	}

	id := chi.URLParam(r, "id")
	if strings.TrimSpace(id) == "" {
		writeError(w, http.StatusBadRequest, "Missing assessment ID")
		return
	}

	ra, err := s.Repo.GetRiskAssessmentByID(r.Context(), id)
	if err != nil {
		if err == repository.ErrNotFound {
			writeError(w, http.StatusNotFound, "Assessment not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Server Error")
		return
	}

	writeJSON(w, http.StatusOK, ra)
}

// handleRegionalUpdateStatus handles PATCH /api/regional/risk-assessments/{id}/status.
func (s *Server) handleRegionalUpdateStatus(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		if s.Config.Environment == "development" {
			claims = &auth.UserClaims{
				UserID: "dev_regional_admin",
				Role: models.RoleForeignAdmin,
			}
		} else {
			writeError(w, http.StatusUnauthorized, "Unauthorized")
			return
		}
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Regional Coordinator access required")
		return
	}

	id := chi.URLParam(r, "id")
	if strings.TrimSpace(id) == "" {
		writeError(w, http.StatusBadRequest, "Missing assessment ID")
		return
	}

	var req struct {
		Status       *int    `json:"status"`
		ContactNotes *string `json:"contactNotes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid JSON payload")
		return
	}

	if req.Status == nil || *req.Status < 0 || *req.Status > 3 {
		writeError(w, http.StatusBadRequest, "Status must be an integer between 0 and 3")
		return
	}

	updated, err := s.Repo.UpdateRegionalRiskAssessmentStatus(r.Context(), id, *req.Status, req.ContactNotes, claims.UserID)
	if err != nil {
		if err == repository.ErrNotFound {
			writeError(w, http.StatusNotFound, "Assessment not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Failed to update assessment status")
		return
	}

	writeJSON(w, http.StatusOK, updated)
}

// handleRegionalStats handles GET /api/regional/stats.
func (s *Server) handleRegionalStats(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		if s.Config.Environment == "development" {
			claims = &auth.UserClaims{
				UserID: "dev_regional_admin",
				Role: models.RoleForeignAdmin,
			}
		} else {
			writeError(w, http.StatusUnauthorized, "Unauthorized")
			return
		}
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Regional Coordinator access required")
		return
	}

	countryScope := strings.TrimSpace(r.URL.Query().Get("country"))

	// Strict Region Isolation for Foreign Admins:
	// A Regional Coordinator only receives stats for their assigned region.
	if claims.Role == models.RoleForeignAdmin {
		var userCountry string
		if claims.Country != nil && *claims.Country != "" {
			userCountry = *claims.Country
		} else {
			if u, err := s.Repo.GetUserByID(r.Context(), claims.UserID); err == nil && u != nil && u.Country != nil {
				userCountry = *u.Country
			}
		}
		if userCountry != "" {
			countryScope = userCountry
		}
	}
	stats, err := s.Repo.GetRegionalDashboardStats(r.Context(), countryScope)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch dashboard stats")
		return
	}

	writeJSON(w, http.StatusOK, stats)
}
