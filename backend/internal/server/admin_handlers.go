package server

import (
	"crypto/rand"
	"encoding/json"
	"errors"
	"log/slog"
	"math/big"
	"net/http"
	"net/mail"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"

	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
)

// generateTempPassword generates a secure 8-character random alphanumeric string.
func generateTempPassword() string {
	const charset = "abcdefghijklmnopqrstuvwxyz0123456789"
	result := make([]byte, 8)
	for i := range result {
		n, err := rand.Int(rand.Reader, big.NewInt(int64(len(charset))))
		if err != nil {
			result[i] = charset[time.Now().UnixNano()%int64(len(charset))]
		} else {
			result[i] = charset[n.Int64()]
		}
	}
	return string(result)
}

// ============================================================================
// 1. GET /api/dashboard/doctors
// ============================================================================

func (s *Server) handleDashboardDoctorsGet(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	doctors, err := s.Repo.ListDoctors(ctx)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to fetch doctors"})
		return
	}

	writeJSON(w, http.StatusOK, doctors)
}

// ============================================================================
// 2. POST /api/dashboard/doctors
// ============================================================================

type createDoctorRequest struct {
	Name          string `json:"name"`
	Email         string `json:"email"`
	Qualification string `json:"qualification"`
	Experience    any    `json:"experience"` // Handles int, float, or string
	Role          string `json:"role"`
}

func (s *Server) handleDashboardDoctorsCreate(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 10*time.Second)
	defer cancel()

	var req createDoctorRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	req.Name = strings.TrimSpace(req.Name)
	req.Email = strings.TrimSpace(req.Email)
	req.Qualification = strings.TrimSpace(req.Qualification)

	if req.Name == "" || req.Email == "" || req.Qualification == "" || req.Experience == nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	// Validate email format
	if _, err := mail.ParseAddress(req.Email); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid email address format"})
		return
	}

	// Parse experience as integer
	expInt := 0
	switch v := req.Experience.(type) {
	case float64:
		expInt = int(v)
	case int:
		expInt = v
	case string:
		parsed, err := strconv.Atoi(strings.TrimSpace(v))
		if err == nil {
			expInt = parsed
		}
	}

	// Generate temporary password and hash with Argon2id
	tempPassword := generateTempPassword()
	hashedPassword, err := s.Verifier.HashPassword(tempPassword)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to hash credentials"})
		return
	}

	// Split name into firstName and lastName
	nameParts := strings.Split(req.Name, " ")
	firstName := nameParts[0]
	lastName := strings.Join(nameParts[1:], " ")

	newUser := &models.User{
		FirstName:          &firstName,
		LastName:           &lastName,
		Email:              req.Email,
		Qualification:      &req.Qualification,
		Experience:         &expInt,
		Role:               models.RoleDoctor,
		Password:           &hashedPassword,
		MustChangePassword: true,
	}

	createdDoctor, err := s.Repo.CreateDoctorAccount(ctx, newUser, req.Name, expInt)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to create doctor (Email might be duplicate)"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"message":      "Doctor created successfully",
		"doctor":       createdDoctor,
		"tempPassword": tempPassword,
	})
}

// ============================================================================
// 3. POST /api/dashboard/doctors/reset-password
// ============================================================================

type resetDoctorPasswordRequest struct {
	DoctorID string `json:"doctorId"`
}

func (s *Server) handleDashboardDoctorResetPassword(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 10*time.Second)
	defer cancel()

	var req resetDoctorPasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.DoctorID) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Doctor ID is required"})
		return
	}

	tempPassword := generateTempPassword()
	hashedPassword, err := s.Verifier.HashPassword(tempPassword)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to hash credentials"})
		return
	}

	err = s.Repo.ResetDoctorPassword(ctx, strings.TrimSpace(req.DoctorID), hashedPassword)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "Doctor not found"})
			return
		}
		if strings.Contains(err.Error(), "not a doctor") {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Target account is not a doctor"})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to reset password"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"message":      "Password reset successfully",
		"tempPassword": tempPassword,
	})
}

// ============================================================================
// 4. GET /api/dashboard/users
// ============================================================================

func (s *Server) handleDashboardUsersGet(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	users, err := s.Repo.ListAllUsers(ctx)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to fetch users"})
		return
	}

	writeJSON(w, http.StatusOK, users)
}

// ============================================================================
// 5. POST /api/dashboard/users
// ============================================================================

type createStaffUserRequest struct {
	FirstName     string `json:"firstName"`
	LastName      string `json:"lastName"`
	Email         string `json:"email"`
	Password      string `json:"password"`
	Role          string  `json:"role"`
	Country       *string `json:"country,omitempty"`
	Qualification string  `json:"qualification,omitempty"`
	Experience    *int   `json:"experience,omitempty"`
}

func (s *Server) handleDashboardUsersCreate(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 10*time.Second)
	defer cancel()

	var req createStaffUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request payload"})
		return
	}

	req.FirstName = strings.TrimSpace(req.FirstName)
	req.LastName = strings.TrimSpace(req.LastName)
	req.Email = strings.TrimSpace(req.Email)
	req.Password = strings.TrimSpace(req.Password)
	req.Role = strings.ToUpper(strings.TrimSpace(req.Role))

	// Validation matching Zod schema: min 2 for names, valid email, min 6 for password, role enum
	if len(req.FirstName) < 2 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "First name must be at least 2 characters"})
		return
	}
	if len(req.LastName) < 2 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Last name must be at least 2 characters"})
		return
	}
	if _, err := mail.ParseAddress(req.Email); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid email address format"})
		return
	}
	if len(req.Password) < 6 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Password must be at least 6 characters"})
		return
	}

	validRole := false
	switch models.Role(req.Role) {
	case models.RoleDoctor, models.RoleNurse, models.RoleLabOwner, models.RoleAdmin, models.RoleForeignAdmin:
		validRole = true
	}
	if !validRole {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid role specified for staff account"})
		return
	}

	if models.Role(req.Role) == models.RoleForeignAdmin {
		if req.Country == nil || strings.TrimSpace(*req.Country) == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Assigned region (country) is required for Regional Coordinator accounts"})
			return
		}
	}

	hashedPassword, err := s.Verifier.HashPassword(req.Password)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to hash credentials"})
		return
	}

	var countryPtr *string
	if req.Country != nil && strings.TrimSpace(*req.Country) != "" {
		cleaned := strings.TrimSpace(*req.Country)
		countryPtr = &cleaned
	}

	qual := strings.TrimSpace(req.Qualification)
	user := &models.User{
		FirstName:          &req.FirstName,
		LastName:           &req.LastName,
		Email:              req.Email,
		Password:           &hashedPassword,
		Role:               models.Role(req.Role),
		Country:            countryPtr,
		Qualification:      &qual,
		Experience:         req.Experience,
		MustChangePassword: true,
	}

	created, err := s.Repo.CreateStaffUser(ctx, user)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to create user. Email might exist."})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"message": "Staff user created successfully",
		"user": map[string]any{
			"id":      created.ID,
			"email":   created.Email,
			"role":    created.Role,
			"country": created.Country,
		},
	})
}

// ============================================================================
// 5b. PATCH /api/dashboard/users/{id}/role & POST /api/dashboard/users/role
// ============================================================================

type updateUserRoleRequest struct {
	UserID  string  `json:"userId"`
	Role    string  `json:"role"`
	Country *string `json:"country,omitempty"`
}

func (s *Server) handleDashboardUserRoleUpdate(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 10*time.Second)
	defer cancel()

	var req updateUserRoleRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request payload"})
		return
	}

	// URL param fallback (e.g. PATCH /dashboard/users/{id}/role)
	urlID := chi.URLParam(r, "id")
	if urlID != "" {
		req.UserID = urlID
	}

	req.UserID = strings.TrimSpace(req.UserID)
	req.Role = strings.ToUpper(strings.TrimSpace(req.Role))

	if req.UserID == "" || req.Role == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "User ID and role are required"})
		return
	}

	var countryPtr *string
	if req.Country != nil && strings.TrimSpace(*req.Country) != "" {
		cleaned := strings.TrimSpace(*req.Country)
		countryPtr = &cleaned
	}

	updated, err := s.Repo.UpdateUserRoleAndCountry(ctx, req.UserID, models.Role(req.Role), countryPtr)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeJSON(w, http.StatusNotFound, map[string]string{"error": "User not found"})
			return
		}
		if strings.Contains(err.Error(), "cannot modify superadmin") ||
			strings.Contains(err.Error(), "cannot assign superadmin") ||
			strings.Contains(err.Error(), "invalid role") {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to update user role"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"message": "User role updated successfully",
		"user": map[string]any{
			"id":        updated.ID,
			"email":     updated.Email,
			"role":      updated.Role,
			"country":   updated.Country,
			"updatedAt": updated.UpdatedAt,
		},
	})
}

// ============================================================================
// 6. GET /api/dashboard-data
// ============================================================================

func (s *Server) handleDashboardData(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 15*time.Second)
	defer cancel()

	if s.SakhiClient == nil {
		slog.Error("Sakhi Care client service is not initialized")
		writeJSON(w, http.StatusServiceUnavailable, map[string]string{
			"status":  "error",
			"message": "Upstream Sakhi Care integration service is unavailable",
		})
		return
	}

	result, err := s.SakhiClient.FetchDashboardData(ctx)
	if err != nil {
		slog.Error("Failed to fetch Sakhi dashboard data", "error", err.Error())
		statusCode := http.StatusBadGateway
		if strings.Contains(err.Error(), "missing required environment variable") {
			statusCode = http.StatusServiceUnavailable
		}
		writeJSON(w, statusCode, map[string]string{
			"status":  "error",
			"message": "Failed to retrieve data from upstream Sakhi Care service",
		})
		return
	}

	writeJSON(w, http.StatusOK, result)
}

// ============================================================================
// 7. GET /api/users
// ============================================================================

func (s *Server) handleUsersList(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	users, err := s.Repo.ListAllUsers(ctx)
	if err != nil {
		http.Error(w, "Internal Error", http.StatusInternalServerError)
		return
	}

	writeJSON(w, http.StatusOK, users)
}

// ============================================================================
// 8. POST /api/users (Preserved original stub behavior)
// ============================================================================

func (s *Server) handleUsersSyncStub(w http.ResponseWriter, r *http.Request) {
	// Original Next.js logic: returns { message: "Not implemented yet" }
	writeJSON(w, http.StatusOK, map[string]string{
		"message": "Not implemented yet",
	})
}

// ============================================================================
// 9. POST /api/user/registration
// ============================================================================

type userRegistrationRequest struct {
	FirstName string `json:"firstName"`
	LastName  string `json:"lastName"`
	Email     string `json:"email"`
	Password  string `json:"password"`
}

func (s *Server) handleUserRegistration(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 10*time.Second)
	defer cancel()

	var req userRegistrationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	req.FirstName = strings.TrimSpace(req.FirstName)
	req.LastName = strings.TrimSpace(req.LastName)
	req.Email = strings.TrimSpace(req.Email)
	req.Password = strings.TrimSpace(req.Password)

	if req.FirstName == "" || req.LastName == "" || req.Email == "" || req.Password == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	if _, err := mail.ParseAddress(req.Email); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid email address format"})
		return
	}

	// Check if user already exists with this email
	existing, err := s.Repo.GetUserByEmail(ctx, req.Email)
	if err == nil && existing != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Email already in use"})
		return
	}

	hashedPassword, err := s.Verifier.HashPassword(req.Password)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal server error"})
		return
	}

	newUser := &models.User{
		FirstName:          &req.FirstName,
		LastName:           &req.LastName,
		Email:              req.Email,
		Password:           &hashedPassword,
		Role:               models.RoleUser,
		MustChangePassword: false,
	}

	created, err := s.Repo.CreateUser(ctx, newUser)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal server error"})
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"message": "Registration successful",
		"user": map[string]any{
			"id":    created.ID,
			"email": created.Email,
		},
	})
}

// ============================================================================
// 10. POST /api/auth/change-password
// ============================================================================

type changePasswordRequest struct {
	Password string `json:"password"`
}

func (s *Server) handleAuthChangePassword(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.UserID == "" {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	ctx, cancel := contextWithTimeout(r.Context(), 10*time.Second)
	defer cancel()

	var req changePasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid password format"})
		return
	}

	req.Password = strings.TrimSpace(req.Password)
	if len(req.Password) < 8 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid password format"})
		return
	}

	hashedPassword, err := s.Verifier.HashPassword(req.Password)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to update password"})
		return
	}

	err = s.Repo.ChangeUserPassword(ctx, claims.UserID, hashedPassword)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to update password"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{
		"message": "Password updated successfully",
	})
}

type updateProfileRequest struct {
	ImageURL      *string `json:"imageUrl"`
	Qualification *string `json:"qualification"`
	Experience    *int    `json:"experience"`
}

func (s *Server) handleAuthUpdateProfile(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.UserID == "" {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	var req updateProfileRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid payload format"})
		return
	}

	ctx, cancel := contextWithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	err := s.Repo.UpdateUserProfile(ctx, claims.UserID, req.ImageURL, req.Qualification, req.Experience)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to update profile"})
		return
	}

	u, err := s.Repo.GetUserByID(ctx, claims.UserID)
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]any{"message": "Profile updated successfully"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"message": "Profile updated successfully",
		"user":    u,
	})
}

// ============================================================================
// 11. logout Server Action (POST /api/actions/auth/logout, POST /api/auth/logout)
// ============================================================================

func (s *Server) handleLogoutAction(w http.ResponseWriter, r *http.Request) {
	redirectTo := r.URL.Query().Get("redirectTo")
	if redirectTo == "" {
		redirectTo = "/staff/login"
	}

	s.clearSessionCookie(w)

	// If browser HTML navigation (GET from a Link), redirect to target
	if r.Method == http.MethodGet && strings.Contains(r.Header.Get("Accept"), "text/html") {
		http.Redirect(w, r, redirectTo, http.StatusSeeOther)
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success":    true,
		"redirectTo": redirectTo,
	})
}

// clearSessionCookie deletes the healcancer_session cookie and legacy NextAuth session tokens.
func (s *Server) clearSessionCookie(w http.ResponseWriter) {
	cookies := []string{
		"healcancer_session",
		"authjs.session-token",
		"__Secure-authjs.session-token",
		"next-auth.session-token",
		"__Secure-next-auth.session-token",
	}
	for _, name := range cookies {
		cookie := &http.Cookie{
			Name:     name,
			Value:    "",
			Path:     "/",
			Expires:  time.Unix(0, 0),
			MaxAge:   -1,
			HttpOnly: true,
			Secure:   s.Config.Environment == "production",
			SameSite: http.SameSiteLaxMode,
		}
		if s.Config.Environment == "production" {
			cookie.Domain = ".healcancersupport.com"
		}
		http.SetCookie(w, cookie)
	}
}

// ============================================================================
// 12. getUserRole Server Action (POST /api/actions/auth/get-user-role, POST /api/auth/get-user-role)
// ============================================================================

type getUserRoleRequest struct {
	Email string `json:"email"`
}

func (s *Server) handleGetUserRoleAction(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	var email string

	// Support JSON body, form value, or query parameter
	contentType := r.Header.Get("Content-Type")
	if strings.HasPrefix(contentType, "application/json") {
		var req getUserRoleRequest
		_ = json.NewDecoder(r.Body).Decode(&req)
		email = req.Email
	} else {
		_ = r.ParseForm()
		email = r.FormValue("email")
	}

	if email == "" {
		email = r.URL.Query().Get("email")
	}

	email = strings.TrimSpace(email)
	if email == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Email is required"})
		return
	}

	role, err := s.Repo.GetUserRoleByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeJSON(w, http.StatusOK, map[string]any{"role": nil})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to lookup role"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"role": role})
}

// handleDashboardContactsGet handles GET /api/dashboard/contacts (Admin/SuperAdmin).
func (s *Server) handleDashboardContactsGet(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	inquiries, err := s.Repo.ListContactInquiries(ctx)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to fetch contact inquiries"})
		return
	}

	writeJSON(w, http.StatusOK, inquiries)
}

// handleDashboardStats handles GET /api/dashboard/stats (Admin/SuperAdmin).
func (s *Server) handleDashboardStats(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 5*time.Second)
	defer cancel()

	userCount, err := s.Repo.CountUsers(ctx)
	if err != nil {
		userCount = 0
	}
	recordCount, err := s.Repo.CountDataRecords(ctx)
	if err != nil {
		recordCount = 0
	}
	inquiryCount, err := s.Repo.CountContactInquiries(ctx)
	if err != nil {
		inquiryCount = 0
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"userCount":    userCount,
		"recordCount":  recordCount,
		"inquiryCount": inquiryCount,
	})
}
