package server

import (
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"regexp"
	"strings"

	"github.com/go-chi/chi/v5"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
)

var emailRegex = regexp.MustCompile(`^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$`)

// handleTestRoute handles GET /api/test-route
func (s *Server) handleTestRoute(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"message": "Test route working"})
}

// handleMapsKey handles GET /api/maps/key (requires authentication).
// Returns only the public browser Maps API key; NEVER exposes server-side credentials like GEMINI_API_KEY.
func (s *Server) handleMapsKey(w http.ResponseWriter, r *http.Request) {
	apiKey := os.Getenv("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY")
	writeJSON(w, http.StatusOK, map[string]string{"key": apiKey})
}

// handleDataList handles GET /api/data (requires authentication)
func (s *Server) handleDataList(w http.ResponseWriter, r *http.Request) {
	records, err := s.Repo.ListDataRecords(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}
	writeJSON(w, http.StatusOK, records)
}

// handleDataCreate handles POST /api/data (requires authentication)
func (s *Server) handleDataCreate(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Title       string  `json:"title"`
		Description *string `json:"description"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if strings.TrimSpace(req.Title) == "" {
		writeError(w, http.StatusBadRequest, "Title is required")
		return
	}

	record, err := s.Repo.CreateDataRecord(r.Context(), &models.DataRecord{
		Title:       req.Title,
		Description: req.Description,
		Status:      "active",
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, record)
}

// handleContactSubmit handles POST /api/contact (matches src/actions/contact.ts)
func (s *Server) handleContactSubmit(w http.ResponseWriter, r *http.Request) {
	var req struct {
		FullName string  `json:"fullName"`
		Email    string  `json:"email"`
		WhoFor   string  `json:"whoFor"`
		Message  string  `json:"message"`
		Phone    *string `json:"phone"`
		Agree    bool    `json:"agree"`
	}
	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "error": "invalid request body or body too large"})
		return
	}

	if strings.TrimSpace(req.FullName) == "" || strings.TrimSpace(req.Email) == "" || strings.TrimSpace(req.Message) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "error": "fullName, email, and message are required"})
		return
	}

	if len(req.FullName) > 100 || len(req.Email) > 100 || len(req.WhoFor) > 50 || len(req.Message) > 5000 {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "error": "input exceeds allowed character limits"})
		return
	}

	if !emailRegex.MatchString(req.Email) {
		writeJSON(w, http.StatusBadRequest, map[string]any{"success": false, "error": "invalid email format"})
		return
	}

	inquiry, err := s.Repo.CreateContactInquiry(r.Context(), &models.ContactInquiry{
		FullName: req.FullName,
		Email:    req.Email,
		WhoFor:   req.WhoFor,
		Message:  req.Message,
		Phone:    req.Phone,
		Agree:    req.Agree,
		Status:   "pending",
	})
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]any{
			"success": false,
			"error":   "Failed to submit form",
		})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"inquiry": inquiry,
	})
}

// handleAuthorsList handles GET /api/authors (public)
func (s *Server) handleAuthorsList(w http.ResponseWriter, r *http.Request) {
	authors, err := s.Repo.ListAuthors(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}
	writeJSON(w, http.StatusOK, authors)
}

// handleAuthorCreate handles POST /api/authors (Admin/SuperAdmin)
func (s *Server) handleAuthorCreate(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Name        string  `json:"name"`
		Image       *string `json:"image"`
		Description *string `json:"description"`
		Occupation  *string `json:"occupation"`
		Position    *string `json:"position"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if strings.TrimSpace(req.Name) == "" {
		writeError(w, http.StatusBadRequest, "Name is required")
		return
	}

	author, err := s.Repo.CreateAuthor(r.Context(), &models.Author{
		Name:        req.Name,
		Image:       req.Image,
		Description: req.Description,
		Occupation:  req.Occupation,
		Position:    req.Position,
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, author)
}

// handleAuthorGet handles GET /api/authors/{id} (public)
func (s *Server) handleAuthorGet(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "author id is required")
		return
	}

	author, err := s.Repo.GetAuthorByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Author not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, author)
}

// handleAuthorUpdate handles PUT /api/authors/{id} (Admin/SuperAdmin)
func (s *Server) handleAuthorUpdate(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "author id is required")
		return
	}

	var req struct {
		Name        string  `json:"name"`
		Image       *string `json:"image"`
		Description *string `json:"description"`
		Occupation  *string `json:"occupation"`
		Position    *string `json:"position"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if strings.TrimSpace(req.Name) == "" {
		writeError(w, http.StatusBadRequest, "Name is required")
		return
	}

	author, err := s.Repo.UpdateAuthor(r.Context(), &models.Author{
		ID:          id,
		Name:        req.Name,
		Image:       req.Image,
		Description: req.Description,
		Occupation:  req.Occupation,
		Position:    req.Position,
	})
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Author not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, author)
}

// handleAuthorDelete handles DELETE /api/authors/{id} (Admin/SuperAdmin)
func (s *Server) handleAuthorDelete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "author id is required")
		return
	}

	blogCount, err := s.Repo.CountBlogsByAuthorID(r.Context(), id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}
	if blogCount > 0 {
		writeError(w, http.StatusBadRequest, "Cannot delete author with associated blogs. Reassign or delete their blogs first.")
		return
	}

	if err := s.Repo.DeleteAuthor(r.Context(), id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Author not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// handleReviewersProfileList handles GET /api/reviewers/profile (public)
func (s *Server) handleReviewersProfileList(w http.ResponseWriter, r *http.Request) {
	reviewers, err := s.Repo.ListReviewers(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}
	writeJSON(w, http.StatusOK, reviewers)
}

// handleReviewerProfileCreate handles POST /api/reviewers/profile (Admin/SuperAdmin)
func (s *Server) handleReviewerProfileCreate(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Name           string          `json:"name"`
		Image          *string         `json:"image"`
		Description    *string         `json:"description"`
		Occupation     *string         `json:"occupation"`
		SignatureQuote *string         `json:"signatureQuote"`
		Career         json.RawMessage `json:"career"`
		OfficeLocation *string         `json:"officeLocation"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if strings.TrimSpace(req.Name) == "" {
		writeError(w, http.StatusBadRequest, "Name is required")
		return
	}

	reviewer, err := s.Repo.CreateReviewer(r.Context(), &models.Reviewer{
		Name:           req.Name,
		Image:          req.Image,
		Description:    req.Description,
		Occupation:     req.Occupation,
		SignatureQuote: req.SignatureQuote,
		Career:         req.Career,
		OfficeLocation: req.OfficeLocation,
	})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, reviewer)
}

// handleReviewerProfileGet handles GET /api/reviewers/profile/{id} (public)
func (s *Server) handleReviewerProfileGet(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "reviewer id is required")
		return
	}

	rev, err := s.Repo.GetReviewerByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Reviewer not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, rev)
}

// handleReviewerProfileUpdate handles PUT /api/reviewers/profile/{id} (Admin/SuperAdmin)
func (s *Server) handleReviewerProfileUpdate(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "reviewer id is required")
		return
	}

	var req struct {
		Name           string          `json:"name"`
		Image          *string         `json:"image"`
		Description    *string         `json:"description"`
		Occupation     *string         `json:"occupation"`
		SignatureQuote *string         `json:"signatureQuote"`
		Career         json.RawMessage `json:"career"`
		OfficeLocation *string         `json:"officeLocation"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if strings.TrimSpace(req.Name) == "" {
		writeError(w, http.StatusBadRequest, "Name is required")
		return
	}

	rev, err := s.Repo.UpdateReviewer(r.Context(), &models.Reviewer{
		ID:             id,
		Name:           req.Name,
		Image:          req.Image,
		Description:    req.Description,
		Occupation:     req.Occupation,
		SignatureQuote: req.SignatureQuote,
		Career:         req.Career,
		OfficeLocation: req.OfficeLocation,
	})
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Reviewer not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, rev)
}

// handleReviewerProfileDelete handles DELETE /api/reviewers/profile/{id} (Admin/SuperAdmin)
func (s *Server) handleReviewerProfileDelete(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "reviewer id is required")
		return
	}

	blogCount, err := s.Repo.CountBlogsByReviewerID(r.Context(), id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}
	if blogCount > 0 {
		writeError(w, http.StatusBadRequest, "Cannot delete reviewer with associated blogs. Reassign or delete their blogs first.")
		return
	}

	if err := s.Repo.DeleteReviewer(r.Context(), id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Reviewer not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// handleReviewersList handles GET /api/reviewers (requires authentication)
// Returns users with role DOCTOR or SUPERADMIN.
func (s *Server) handleReviewersList(w http.ResponseWriter, r *http.Request) {
	users, err := s.Repo.ListMedicalReviewers(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	type MedicalReviewerSummary struct {
		ID            string      `json:"id"`
		ClerkID       *string     `json:"clerkId,omitempty"`
		FirstName     *string     `json:"firstName,omitempty"`
		LastName      *string     `json:"lastName,omitempty"`
		Role          models.Role `json:"role"`
		Qualification *string     `json:"qualification,omitempty"`
	}

	result := make([]MedicalReviewerSummary, len(users))
	for i, u := range users {
		result[i] = MedicalReviewerSummary{
			ID:            u.ID,
			ClerkID:       u.ClerkID,
			FirstName:     u.FirstName,
			LastName:      u.LastName,
			Role:          u.Role,
			Qualification: u.Qualification,
		}
	}

	writeJSON(w, http.StatusOK, result)
}

// checkAdminOrSuperAdmin enforces that authenticated actor is ADMIN or SUPERADMIN.
func (s *Server) checkAdminOrSuperAdmin(r *http.Request) bool {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		return false
	}
	return claims.Role == models.RoleAdmin || claims.Role == models.RoleSuperAdmin
}
