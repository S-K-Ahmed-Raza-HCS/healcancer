package server

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
)

func generateShortUUID() string {
	b := make([]byte, 8)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}

func (s *Server) getCallerCountry(r *http.Request, claims *auth.UserClaims) string {
	if claims == nil {
		return ""
	}
	if claims.Country != nil && *claims.Country != "" {
		return *claims.Country
	}
	if u, err := s.Repo.GetUserByID(r.Context(), claims.UserID); err == nil && u != nil && u.Country != nil {
		return *u.Country
	}
	return ""
}

// handleRegionalPartnersList handles GET /api/regional/partners.
func (s *Server) handleRegionalPartnersList(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	query := r.URL.Query()

	country := strings.TrimSpace(query.Get("country"))
	partnerType := strings.TrimSpace(query.Get("type"))

	// Default activeOnly to true unless coordinator requests all
	activeOnly := true
	if activeStr := query.Get("activeOnly"); activeStr == "false" && claims != nil && canAccessRegional(claims.Role) {
		activeOnly = false
	}

	// If coordinator is Foreign Admin, enforce their country
	if claims != nil && claims.Role == models.RoleForeignAdmin {
		userCountry := s.getCallerCountry(r, claims)
		if userCountry != "" {
			country = userCountry
		}
	} else if country == "" {
		// Default public queries to Nigeria if not specified
		country = "Nigeria"
	}

	partners, err := s.Repo.ListRegionalPartners(r.Context(), country, partnerType, activeOnly)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to query regional facilities")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"data":    partners,
		"country": country,
		"total":   len(partners),
	})
}

// handleRegionalPartnerCreate handles POST /api/regional/partners.
func (s *Server) handleRegionalPartnerCreate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Authentication required")
		return
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Coordinator access required")
		return
	}

	var input models.CreatePartnerInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid JSON payload")
		return
	}

	input.Name = strings.TrimSpace(input.Name)
	input.Type = strings.ToUpper(strings.TrimSpace(input.Type))
	input.City = strings.TrimSpace(input.City)
	input.Address = strings.TrimSpace(input.Address)
	input.Phone = strings.TrimSpace(input.Phone)

	if input.Name == "" || input.City == "" || input.Address == "" || input.Phone == "" {
		writeError(w, http.StatusBadRequest, "Name, city, address, and phone are required")
		return
	}

	if input.Type != "HOSPITAL" && input.Type != "SOCIETY" && input.Type != "CLINIC" {
		input.Type = "HOSPITAL"
	}

	country := strings.TrimSpace(input.Country)
	if claims.Role == models.RoleForeignAdmin {
		userCountry := s.getCallerCountry(r, claims)
		if userCountry != "" {
			country = userCountry
		}
	}
	if country == "" {
		country = "Nigeria"
	}

	services := input.Services
	if len(services) == 0 {
		services = json.RawMessage("[]")
	}

	isVerified := true
	if input.IsVerified != nil {
		isVerified = *input.IsVerified
	}

	partner := &models.RegionalPartner{
		ID:             fmt.Sprintf("part-%s-%s", strings.ToLower(country[:2]), generateShortUUID()),
		Name:           input.Name,
		Type:           input.Type,
		Country:        country,
		City:           input.City,
		State:          input.State,
		Address:        input.Address,
		Phone:          input.Phone,
		WhatsApp:       input.WhatsApp,
		Email:          input.Email,
		Website:        input.Website,
		Services:       services,
		Description:    input.Description,
		OperatingHours: input.OperatingHours,
		IsVerified:     isVerified,
		IsActive:       true,
		CreatedBy:      &claims.UserID,
	}

	if err := s.Repo.CreateRegionalPartner(r.Context(), partner); err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to create regional partner")
		return
	}

	writeJSON(w, http.StatusCreated, partner)
}

// handleRegionalPartnerUpdate handles PATCH/PUT /api/regional/partners/{id}.
func (s *Server) handleRegionalPartnerUpdate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Authentication required")
		return
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Coordinator access required")
		return
	}

	partnerID := chi.URLParam(r, "id")
	if partnerID == "" {
		writeError(w, http.StatusBadRequest, "Partner ID is required")
		return
	}

	existing, err := s.Repo.GetRegionalPartnerByID(r.Context(), partnerID)
	if err != nil || existing == nil {
		writeError(w, http.StatusNotFound, "Regional facility not found")
		return
	}

	// Strict Region Isolation check
	if claims.Role == models.RoleForeignAdmin {
		userCountry := s.getCallerCountry(r, claims)
		if userCountry != "" && !strings.EqualFold(existing.Country, userCountry) {
			writeError(w, http.StatusForbidden, "Forbidden: Cannot modify facilities outside your assigned desk")
			return
		}
	}

	var input models.UpdatePartnerInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid JSON payload")
		return
	}

	if input.Name != nil && strings.TrimSpace(*input.Name) != "" {
		existing.Name = strings.TrimSpace(*input.Name)
	}
	if input.Type != nil && strings.TrimSpace(*input.Type) != "" {
		existing.Type = strings.ToUpper(strings.TrimSpace(*input.Type))
	}
	if input.City != nil && strings.TrimSpace(*input.City) != "" {
		existing.City = strings.TrimSpace(*input.City)
	}
	if input.State != nil {
		existing.State = input.State
	}
	if input.Address != nil && strings.TrimSpace(*input.Address) != "" {
		existing.Address = strings.TrimSpace(*input.Address)
	}
	if input.Phone != nil && strings.TrimSpace(*input.Phone) != "" {
		existing.Phone = strings.TrimSpace(*input.Phone)
	}
	if input.WhatsApp != nil {
		existing.WhatsApp = input.WhatsApp
	}
	if input.Email != nil {
		existing.Email = input.Email
	}
	if input.Website != nil {
		existing.Website = input.Website
	}
	if input.Services != nil {
		existing.Services = *input.Services
	}
	if input.Description != nil {
		existing.Description = input.Description
	}
	if input.OperatingHours != nil {
		existing.OperatingHours = input.OperatingHours
	}
	if input.IsVerified != nil {
		existing.IsVerified = *input.IsVerified
	}
	if input.IsActive != nil {
		existing.IsActive = *input.IsActive
	}

	if err := s.Repo.UpdateRegionalPartner(r.Context(), existing); err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to update regional partner")
		return
	}

	writeJSON(w, http.StatusOK, existing)
}

// handleRegionalPartnerDelete handles DELETE /api/regional/partners/{id}.
func (s *Server) handleRegionalPartnerDelete(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Authentication required")
		return
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Coordinator access required")
		return
	}

	partnerID := chi.URLParam(r, "id")
	if partnerID == "" {
		writeError(w, http.StatusBadRequest, "Partner ID is required")
		return
	}

	existing, err := s.Repo.GetRegionalPartnerByID(r.Context(), partnerID)
	if err != nil || existing == nil {
		writeError(w, http.StatusNotFound, "Regional facility not found")
		return
	}

	if claims.Role == models.RoleForeignAdmin {
		userCountry := s.getCallerCountry(r, claims)
		if userCountry != "" && !strings.EqualFold(existing.Country, userCountry) {
			writeError(w, http.StatusForbidden, "Forbidden: Cannot delete facilities outside your assigned desk")
			return
		}
	}

	// Soft delete by setting isActive = false
	if err := s.Repo.ToggleRegionalPartnerStatus(r.Context(), partnerID, false); err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to deactivate facility")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"success": true, "message": "Facility deactivated"})
}

// handleConsultationInquiryCreate handles POST /api/regional/consultations (Public).
func (s *Server) handleConsultationInquiryCreate(w http.ResponseWriter, r *http.Request) {
	var input models.CreateInquiryInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid JSON payload")
		return
	}

	input.PatientName = strings.TrimSpace(input.PatientName)
	input.PatientPhone = strings.TrimSpace(input.PatientPhone)
	input.PartnerID = strings.TrimSpace(input.PartnerID)
	input.Channel = strings.ToUpper(strings.TrimSpace(input.Channel))

	if input.PartnerID == "" || input.PatientName == "" || input.PatientPhone == "" {
		writeError(w, http.StatusBadRequest, "Partner ID, patient name, and phone are required")
		return
	}

	if input.Channel == "" {
		input.Channel = "PHONE"
	}

	// Verify partner facility and extract authoritative country
	partner, err := s.Repo.GetRegionalPartnerByID(r.Context(), input.PartnerID)
	if err != nil || partner == nil {
		writeError(w, http.StatusBadRequest, "Selected facility not found")
		return
	}

	country := partner.Country
	if input.Country != nil && *input.Country != "" {
		country = *input.Country
	}

	inquiry := &models.ConsultationInquiry{
		ID:               fmt.Sprintf("inq-%s-%s", strings.ToLower(country[:2]), generateShortUUID()),
		RiskAssessmentID: input.RiskAssessmentID,
		PartnerID:        input.PartnerID,
		PatientName:      input.PatientName,
		PatientPhone:     input.PatientPhone,
		PatientEmail:     input.PatientEmail,
		Country:          country,
		Channel:          input.Channel,
		Status:           0, // Pending
		PreferredDate:    input.PreferredDate,
		PatientNotes:     input.PatientNotes,
	}

	if err := s.Repo.CreateConsultationInquiry(r.Context(), inquiry); err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to record consultation inquiry")
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"success": true,
		"message": "Consultation inquiry securely submitted",
		"data":    inquiry,
	})
}

// handleConsultationInquiriesList handles GET /api/regional/consultations.
func (s *Server) handleConsultationInquiriesList(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Authentication required")
		return
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Coordinator access required")
		return
	}

	query := r.URL.Query()
	country := strings.TrimSpace(query.Get("country"))
	partnerID := strings.TrimSpace(query.Get("partnerId"))

	// Strict Region Isolation for Foreign Admins
	if claims.Role == models.RoleForeignAdmin {
		userCountry := s.getCallerCountry(r, claims)
		if userCountry != "" {
			country = userCountry
		}
	}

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

	limit := 50
	if l, err := strconv.Atoi(query.Get("limit")); err == nil && l > 0 && l <= 100 {
		limit = l
	}

	offset := (page - 1) * limit

	inquiries, total, err := s.Repo.ListConsultationInquiries(r.Context(), country, statusPtr, partnerID, limit, offset)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to query consultation leads")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"data":    inquiries,
		"total":   total,
		"page":    page,
		"limit":   limit,
		"country": country,
	})
}

// handleConsultationInquiryStatusUpdate handles PATCH /api/regional/consultations/{id}/status.
func (s *Server) handleConsultationInquiryStatusUpdate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Authentication required")
		return
	}
	if !canAccessRegional(claims.Role) {
		writeError(w, http.StatusForbidden, "Forbidden: Coordinator access required")
		return
	}

	inquiryID := chi.URLParam(r, "id")
	if inquiryID == "" {
		writeError(w, http.StatusBadRequest, "Inquiry ID is required")
		return
	}

	existing, err := s.Repo.GetConsultationInquiryByID(r.Context(), inquiryID)
	if err != nil || existing == nil {
		writeError(w, http.StatusNotFound, "Consultation inquiry not found")
		return
	}

	if claims.Role == models.RoleForeignAdmin {
		userCountry := s.getCallerCountry(r, claims)
		if userCountry != "" && !strings.EqualFold(existing.Country, userCountry) {
			writeError(w, http.StatusForbidden, "Forbidden: Cannot update inquiries outside your assigned desk")
			return
		}
	}

	var input models.UpdateInquiryStatusInput
	if err := json.NewDecoder(r.Body).Decode(&input); err != nil {
		writeError(w, http.StatusBadRequest, "Invalid JSON payload")
		return
	}

	if err := s.Repo.UpdateConsultationInquiryStatus(r.Context(), inquiryID, input.Status, input.CoordinatorNotes); err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to update inquiry status")
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": "Inquiry status updated successfully",
	})
}

