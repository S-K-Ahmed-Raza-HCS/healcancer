package server

import (
	"bytes"
	"encoding/csv"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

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

func (s *Server) resolveRegionalClaims(w http.ResponseWriter, r *http.Request) (*auth.UserClaims, bool) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		if s.Config.Environment == "development" {
			claims = &auth.UserClaims{
				UserID: "dev_regional_admin",
				Role:   models.RoleForeignAdmin,
			}
		} else {
			writeError(w, http.StatusUnauthorized, "Unauthorized")
			return nil, false
		}
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Regional Coordinator access required")
		return nil, false
	}
	return claims, true
}

func (s *Server) enforceRegionalCountryScope(r *http.Request, claims *auth.UserClaims, requestedCountry string) string {
	country := strings.TrimSpace(requestedCountry)
	if claims.Role == models.RoleForeignAdmin {
		var userCountry string
		if claims.Country != nil && *claims.Country != "" {
			userCountry = *claims.Country
		} else if u, err := s.Repo.GetUserByID(r.Context(), claims.UserID); err == nil && u != nil && u.Country != nil {
			userCountry = *u.Country
		}
		if userCountry != "" {
			return userCountry
		}
	}
	return country
}

func parseRegionalFilterFromRequest(r *http.Request, country string) repository.RegionalAssessmentsFilter {
	query := r.URL.Query()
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

	return repository.RegionalAssessmentsFilter{
		Country: country,
		State:   strings.TrimSpace(query.Get("state")),
		LGA:     strings.TrimSpace(query.Get("lga")),
		Program: strings.TrimSpace(query.Get("program")),
		Status:  statusPtr,
		Bucket:  strings.TrimSpace(query.Get("bucket")),
		Search:  strings.TrimSpace(query.Get("search")),
		Limit:   limit,
		Offset:  (page - 1) * limit,
	}
}

// handleRegionalRiskAssessmentsList handles GET /api/regional/risk-assessments.
func (s *Server) handleRegionalRiskAssessmentsList(w http.ResponseWriter, r *http.Request) {
	claims, ok := s.resolveRegionalClaims(w, r)
	if !ok {
		return
	}

	country := s.enforceRegionalCountryScope(r, claims, r.URL.Query().Get("country"))
	filter := parseRegionalFilterFromRequest(r, country)
	page := (filter.Offset / filter.Limit) + 1

	assessments, total, err := s.Repo.ListRegionalRiskAssessments(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to query regional assessments")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"data":  assessments,
		"total": total,
		"page":  page,
		"limit": filter.Limit,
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
	claims, ok := s.resolveRegionalClaims(w, r)
	if !ok {
		return
	}

	countryScope := s.enforceRegionalCountryScope(r, claims, r.URL.Query().Get("country"))
	stats, err := s.Repo.GetRegionalDashboardStats(r.Context(), countryScope)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch dashboard stats")
		return
	}

	writeJSON(w, http.StatusOK, stats)
}

// handleRegionalLocationBreakdown handles GET /api/regional/location-breakdown.
func (s *Server) handleRegionalLocationBreakdown(w http.ResponseWriter, r *http.Request) {
	claims, ok := s.resolveRegionalClaims(w, r)
	if !ok {
		return
	}

	query := r.URL.Query()
	countryScope := s.enforceRegionalCountryScope(r, claims, query.Get("country"))
	stateFilter := strings.TrimSpace(query.Get("state"))
	programFilter := strings.TrimSpace(query.Get("program"))

	breakdown, err := s.Repo.GetRegionalLocationBreakdown(r.Context(), countryScope, stateFilter, programFilter)
	if err != nil {
		log.Printf("[REGIONAL] Failed to compute regional location breakdown: %v", err)
		writeError(w, http.StatusInternalServerError, "Failed to compute regional location breakdown")
		return
	}

	writeJSON(w, http.StatusOK, breakdown)
}

func csvSafeCell(val string) string {
	trimmed := strings.TrimSpace(val)
	if trimmed == "" {
		return ""
	}
	if strings.HasPrefix(trimmed, "=") || strings.HasPrefix(trimmed, "+") ||
		strings.HasPrefix(trimmed, "-") || strings.HasPrefix(trimmed, "@") {
		return "'" + trimmed
	}
	return trimmed
}

func formatStatusLabel(status int) string {
	switch status {
	case 0:
		return "Not Contacted"
	case 1:
		return "Contacted"
	case 2:
		return "Escalated"
	case 3:
		return "Completed"
	default:
		return fmt.Sprintf("Status %d", status)
	}
}

// handleRegionalExportCSV handles GET /api/regional/export returning filtered risk assessments as CSV.
func (s *Server) handleRegionalExportCSV(w http.ResponseWriter, r *http.Request) {
	claims, ok := s.resolveRegionalClaims(w, r)
	if !ok {
		return
	}

	country := s.enforceRegionalCountryScope(r, claims, r.URL.Query().Get("country"))
	filter := parseRegionalFilterFromRequest(r, country)
	filter.Limit = 5000
	filter.Offset = 0

	assessments, _, err := s.Repo.ListRegionalRiskAssessments(r.Context(), filter)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to export regional assessments")
		return
	}

	var buf bytes.Buffer
	writer := csv.NewWriter(&buf)
	_ = writer.Write([]string{
		"ID", "Patient Name", "Age", "Gender", "Phone", "Email",
		"Country", "State", "LGA", "Outreach Program",
		"Risk Bucket", "Risk Score", "Triage Status", "Recommended Action", "Screened At",
	})

	for _, ra := range assessments {
		scoreStr := ""
		if ra.Score != nil {
			scoreStr = strconv.Itoa(*ra.Score)
		}
		deref := func(p *string) string {
			if p == nil {
				return ""
			}
			return *p
		}
		_ = writer.Write([]string{
			ra.ID,
			csvSafeCell(ra.Name),
			strconv.Itoa(ra.Age),
			ra.Gender,
			csvSafeCell(ra.Phone),
			csvSafeCell(deref(ra.Email)),
			csvSafeCell(deref(ra.Country)),
			csvSafeCell(deref(ra.State)),
			csvSafeCell(deref(ra.LGA)),
			csvSafeCell(deref(ra.Program)),
			ra.Bucket,
			scoreStr,
			formatStatusLabel(ra.Status),
			csvSafeCell(ra.RecommendedAction),
			ra.CreatedAt.UTC().Format(time.RFC3339),
		})
	}
	writer.Flush()

	scopePart := strings.ToLower(country)
	if scopePart == "" || scopePart == "all" {
		scopePart = "global"
	}
	if filter.State != "" && !strings.EqualFold(filter.State, "ALL") {
		scopePart += "-" + strings.ToLower(strings.ReplaceAll(filter.State, " ", "_"))
	}
	filename := fmt.Sprintf("healcancer-screenings-%s-%s.csv", scopePart, time.Now().UTC().Format("2006-01-02"))

	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(buf.Bytes())
}
