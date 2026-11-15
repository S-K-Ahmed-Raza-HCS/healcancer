package server

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
)

func (s *Server) setupRoutes() {
	// Root service info probe
	s.Router.Get("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]interface{}{
			"service":  "Heal-Cancer Go API Backend",
			"status":   "running",
			"version":  "1.2.0-phase2",
			"health":   "/api/health",
			"frontend": "http://localhost:3000",
		})
	})

	// Liveness & Readiness probe
	s.Router.Get("/api/health", s.handleHealthCheck)
	s.Router.Get("/api/v1/health", s.handleHealthCheck)

	s.Router.Route("/api", func(r chi.Router) {
		// Public Endpoints
		r.Get("/test-route", s.handleTestRoute)
		r.Post("/contact", s.handleContactSubmit)
		r.Post("/auth/login", s.handleLogin)
		r.Get("/auth/session", s.handleSession)
		r.Get("/authors", s.handleAuthorsList)
		r.Get("/authors/{id}", s.handleAuthorGet)
		r.Get("/reviewers/profile", s.handleReviewersProfileList)
		r.Get("/reviewers/profile/{id}", s.handleReviewerProfileGet)
		r.Get("/blogs/public", s.handlePublicBlogsList)
		r.Get("/blogs/slug/{slug}", s.handlePublicBlogBySlug)
		r.Get("/blogs/{id}", s.handleBlogGet)

		// CSV Export & Import Endpoints
		r.Get("/blogs/export", s.handleBlogsExport)
		r.Post("/blogs/import", s.handleBlogsImport)
		r.Get("/authors/export", s.handleAuthorsExport)
		r.Post("/authors/import", s.handleAuthorsImport)
		r.Get("/reviewers/export", s.handleReviewersExport)
		r.Post("/reviewers/import", s.handleReviewersImport)
		r.Get("/comments", s.handleCommentsList)
		r.Post("/risk-men", s.handleRiskMenSubmit)
		r.Post("/risk-women", s.handleRiskWomenSubmit)

		// Patient Portal: Public Registration & Recovery (Batch 4)
		r.Post("/patient/registration", s.handlePatientRegister)
		r.Post("/patient/external-registration", s.handlePatientExternalRegister)
		r.Post("/actions/register", s.handleUserRegisterAction)
		r.Post("/patient/recover-id", s.handlePatientRecoverID)

		// Public User Registration & Auth Server Actions (Batch 5)
		r.Post("/user/registration", s.handleUserRegistration)
		r.Post("/actions/auth/logout", s.handleLogoutAction)
		r.Post("/auth/logout", s.handleLogoutAction)
		r.Get("/auth/signout", s.handleLogoutAction)
		r.Post("/auth/signout", s.handleLogoutAction)
		r.Post("/actions/auth/get-user-role", s.handleGetUserRoleAction)
		r.Get("/actions/auth/get-user-role", s.handleGetUserRoleAction)
		r.Post("/auth/get-user-role", s.handleGetUserRoleAction)
		r.Get("/auth/get-user-role", s.handleGetUserRoleAction)

		// Public AI Chatbot & OCR Endpoints
		r.Post("/chatbot", s.handleChatbot)
		r.Post("/ocr", s.handleVisionOCR)

		// Authenticated Routes
		r.Group(func(pr chi.Router) {
			pr.Use(s.Authenticator.RequireAuth)

			pr.Get("/auth/me", s.handleMe)
			pr.Get("/user/me", s.handleMe)
			pr.Post("/auth/change-password", s.handleAuthChangePassword)
			pr.Patch("/auth/profile", s.handleAuthUpdateProfile)
			pr.Put("/auth/profile", s.handleAuthUpdateProfile)
			pr.Get("/maps/key", s.handleMapsKey)
			pr.Get("/data", s.handleDataList)
			pr.Post("/data", s.handleDataCreate)
			pr.Get("/reviewers", s.handleReviewersList)

			// Patient Portal & Clinical Intake (Batch 4)
			pr.Get("/patient/profile", s.handlePatientProfileGet)
			pr.Post("/patient/profile", s.handlePatientProfileUpdate)
			pr.Put("/patient/profile", s.handlePatientProfileUpdate)
			pr.Get("/patient/dashboard", s.handlePatientDashboard)
			pr.Get("/patient/history", s.handlePatientHistoryGet)
			pr.Post("/patient/history", s.handlePatientHistoryCreate)
			pr.Post("/patient/already-diagnosed", s.handlePatientAlreadyDiagnosed)
			pr.Get("/patient/journey", s.handlePatientJourney)
			pr.Get("/patient/reports", s.handlePatientReports)
			pr.Get("/patient/reports-with-analysis", s.handlePatientReportsAnalysis)
			pr.Post("/patient/contact", s.handlePatientContact)

			// Patient Maps & Clinical AI Analysis
			pr.Post("/maps/nearby-places", s.handleMapsNearbyPlaces)
			pr.Post("/ai/analyze-reports", s.handleAIAnalyzeReports)

			// Patient Document & Prescription Uploads / Direct Analysis (Batch 7)
			pr.Post("/upload/patient-avatar", s.handleUploadPatientAvatar)
			pr.Post("/patient/upload", s.handlePatientUpload)
			pr.Post("/patient/upload-prescription", s.handlePatientUploadPrescription)
			pr.Post("/patient/analyze", s.handlePatientAnalyze)

			// Editorial: Blogs (Author actions) & Comments
			pr.Get("/blogs", s.handleBlogsList)
			pr.Put("/blogs/{id}", s.handleBlogUpdate)
			pr.Delete("/blogs/{id}", s.handleBlogDelete)
			pr.Put("/blogs/{id}/submit", s.handleBlogSubmit)
			pr.Post("/blogs/{id}/submit", s.handleBlogSubmit)

			pr.Post("/comments", s.handleCommentCreate)
			pr.Post("/comments/like", s.handleCommentLikeToggle)

			// Nurse & Clinical Risk Screening Workflow
			pr.Group(func(nr chi.Router) {
				nr.Use(s.Authenticator.RequireRole(models.RoleNurse, models.RoleAdmin, models.RoleSuperAdmin))

				nr.Get("/nurse/risk-assessments", s.handleNurseRiskAssessmentsList)
				nr.Patch("/nurse/update-risk-status", s.handleNurseUpdateRiskStatus)
				nr.Put("/nurse/update-risk-status", s.handleNurseUpdateRiskStatus)
				nr.Post("/nurse/update-risk-status", s.handleNurseUpdateRiskStatus)
				nr.Post("/actions/risk/update-status", s.handleRiskActionStatusUpdate)
			})
		// Regional Coordinator & Foreign Admin Workflow
		r.Get("/regional/risk-assessments", s.handleRegionalRiskAssessmentsList)
		r.Get("/regional/risk-assessments/{id}", s.handleRegionalRiskAssessmentByID)
		r.Patch("/regional/risk-assessments/{id}/status", s.handleRegionalUpdateStatus)
		r.Get("/regional/stats", s.handleRegionalStats)
		r.Get("/regional/location-breakdown", s.handleRegionalLocationBreakdown)
		r.Get("/regional/export", s.handleRegionalExportCSV)

		// Regional Partners & Facilities Directory (Public & Coordinator)
		r.Get("/regional/partners", s.handleRegionalPartnersList)
		r.Post("/regional/partners", s.handleRegionalPartnerCreate)
		r.Patch("/regional/partners/{id}", s.handleRegionalPartnerUpdate)
		r.Put("/regional/partners/{id}", s.handleRegionalPartnerUpdate)
		r.Delete("/regional/partners/{id}", s.handleRegionalPartnerDelete)

		// Regional Consultation Booking & Lead Inquiries
		r.Post("/regional/consultations", s.handleConsultationInquiryCreate)
		r.Get("/regional/consultations", s.handleConsultationInquiriesList)
		r.Patch("/regional/consultations/{id}/status", s.handleConsultationInquiryStatusUpdate)


			// Admin & SuperAdmin Endpoints
			pr.Group(func(ar chi.Router) {
				ar.Use(s.Authenticator.RequireRole(models.RoleAdmin, models.RoleSuperAdmin))

				ar.Post("/authors", s.handleAuthorCreate)
				ar.Put("/authors/{id}", s.handleAuthorUpdate)
				ar.Delete("/authors/{id}", s.handleAuthorDelete)

				ar.Post("/reviewers/profile", s.handleReviewerProfileCreate)
				ar.Put("/reviewers/profile/{id}", s.handleReviewerProfileUpdate)
				ar.Delete("/reviewers/profile/{id}", s.handleReviewerProfileDelete)

				ar.Post("/blogs", s.handleBlogCreate)
				ar.Put("/blogs/{id}/approve", s.handleBlogApprove)
				ar.Post("/blogs/{id}/approve", s.handleBlogApprove)

				// Administration & Staff Rostering (Batch 5)
				ar.Get("/dashboard/doctors", s.handleDashboardDoctorsGet)
				ar.Post("/dashboard/doctors", s.handleDashboardDoctorsCreate)
				ar.Post("/dashboard/doctors/reset-password", s.handleDashboardDoctorResetPassword)
				ar.Get("/dashboard/contacts", s.handleDashboardContactsGet)
				ar.Get("/dashboard/stats", s.handleDashboardStats)

				// Admin Image Upload (Batch 7)
				ar.Post("/upload/image", s.handleUploadImage)
			})

			// SuperAdmin Only Endpoints
			pr.Group(func(sr chi.Router) {
				sr.Use(s.Authenticator.RequireRole(models.RoleSuperAdmin))

				sr.Get("/blogs/admin", s.handleBlogsAdminList)
				sr.Get("/blogs/pending", s.handleBlogsPendingList)

				sr.Put("/blogs/{id}/approve", s.handleBlogApprove)
				sr.Post("/blogs/{id}/approve", s.handleBlogApprove)

				sr.Put("/blogs/{id}/feature", s.handleBlogFeature)
				sr.Post("/blogs/{id}/feature", s.handleBlogFeature)

				sr.Put("/blogs/{id}/reject", s.handleBlogReject)
				sr.Post("/blogs/{id}/reject", s.handleBlogReject)

				// SuperAdmin Dashboard Aggregated Data Proxy (Batch 5)
				sr.Get("/dashboard-data", s.handleDashboardData)

				// SuperAdmin User & Staff Management
				sr.Get("/dashboard/users", s.handleDashboardUsersGet)
				sr.Post("/dashboard/users", s.handleDashboardUsersCreate)
				sr.Patch("/dashboard/users/{id}/role", s.handleDashboardUserRoleUpdate)
				sr.Post("/dashboard/users/role", s.handleDashboardUserRoleUpdate)
				sr.Get("/users", s.handleUsersList)
				sr.Post("/users", s.handleUsersSyncStub)
			})

			// Doctor Endpoints (Batch 5A & 5B Prescription Workflow + Clinical AI + Doctor Portal)
			pr.Group(func(dr chi.Router) {
				dr.Use(s.Authenticator.RequireRole(models.RoleDoctor, models.RoleSuperAdmin))

				dr.Get("/doctor/dashboard", s.handleDoctorDashboardGet)
				dr.Get("/doctor/prescription/{riskId}", s.handleDoctorPrescriptionContextGet)
				dr.Get("/doctor/treatment/{id}", s.handleDoctorTreatmentContextGet)

				dr.Post("/doctor/treatment", s.handleDoctorTreatmentCreate)
				dr.Post("/doctor/change-password", s.handleDoctorChangePassword)
				dr.Post("/doctor/prescription", s.handleDoctorPrescriptionGenerate)
				dr.Post("/actions/doctor/generate-prescription", s.handleDoctorPrescriptionAction)
				dr.Post("/actions/doctor/create-prescription", s.handleDoctorCreatePrescription)
				dr.Post("/ai/analyze-history", s.handleAIAnalyzeHistory)
			})
		})

		// API v1 namespace compatibility alias
		r.Route("/v1", func(v1 chi.Router) {
			v1.Post("/auth/login", s.handleLogin)
			v1.Post("/user/registration", s.handleUserRegistration)
			v1.Post("/actions/auth/logout", s.handleLogoutAction)
			v1.Post("/auth/logout", s.handleLogoutAction)
			v1.Get("/auth/signout", s.handleLogoutAction)
			v1.Post("/auth/signout", s.handleLogoutAction)
			v1.Post("/actions/auth/get-user-role", s.handleGetUserRoleAction)
			v1.Get("/actions/auth/get-user-role", s.handleGetUserRoleAction)
			v1.Post("/chatbot", s.handleChatbot)
			v1.Post("/ocr", s.handleVisionOCR)
			v1.Post("/patient/registration", s.handlePatientRegister)
			v1.Post("/patient/external-registration", s.handlePatientExternalRegister)
			v1.Post("/actions/register", s.handleUserRegisterAction)
			v1.Post("/patient/recover-id", s.handlePatientRecoverID)
			v1.Get("/blogs/public", s.handlePublicBlogsList)
			v1.Get("/blogs/slug/{slug}", s.handlePublicBlogBySlug)
			v1.Get("/blogs/{id}", s.handleBlogGet)
			v1.Group(func(pr chi.Router) {

				pr.Use(s.Authenticator.RequireAuth)
				pr.Get("/auth/me", s.handleMe)
				pr.Post("/auth/change-password", s.handleAuthChangePassword)
				pr.Patch("/auth/profile", s.handleAuthUpdateProfile)
				pr.Put("/auth/profile", s.handleAuthUpdateProfile)
				pr.Get("/data", s.handleDataList)
				pr.Post("/data", s.handleDataCreate)
				pr.Get("/dashboard/contacts", s.handleDashboardContactsGet)
				pr.Get("/dashboard/stats", s.handleDashboardStats)

				// v1 SuperAdmin User Management & Dashboard Proxies
				pr.Group(func(v1sr chi.Router) {
					v1sr.Use(s.Authenticator.RequireRole(models.RoleSuperAdmin))
					v1sr.Get("/users", s.handleUsersList)
					v1sr.Post("/users", s.handleUsersSyncStub)
					v1sr.Get("/dashboard/users", s.handleDashboardUsersGet)
					v1sr.Post("/dashboard/users", s.handleDashboardUsersCreate)
					v1sr.Patch("/dashboard/users/{id}/role", s.handleDashboardUserRoleUpdate)
					v1sr.Post("/dashboard/users/role", s.handleDashboardUserRoleUpdate)
					v1sr.Get("/dashboard-data", s.handleDashboardData)
					v1sr.Get("/dashboard/doctors", s.handleDashboardDoctorsGet)
					v1sr.Post("/dashboard/doctors", s.handleDashboardDoctorsCreate)
					v1sr.Post("/dashboard/doctors/reset-password", s.handleDashboardDoctorResetPassword)
				})

				// v1 Nurse Risk Screening Workflow
				pr.Group(func(v1nr chi.Router) {
					v1nr.Use(s.Authenticator.RequireRole(models.RoleNurse, models.RoleAdmin, models.RoleSuperAdmin))
					v1nr.Get("/nurse/risk-assessments", s.handleNurseRiskAssessmentsList)
					v1nr.Patch("/nurse/update-risk-status", s.handleNurseUpdateRiskStatus)
					v1nr.Put("/nurse/update-risk-status", s.handleNurseUpdateRiskStatus)
					v1nr.Post("/nurse/update-risk-status", s.handleNurseUpdateRiskStatus)
					v1nr.Post("/actions/risk/update-status", s.handleRiskActionStatusUpdate)
				})
				// v1 Regional Coordinator Workflow
				v1.Get("/regional/risk-assessments", s.handleRegionalRiskAssessmentsList)
				v1.Get("/regional/risk-assessments/{id}", s.handleRegionalRiskAssessmentByID)
				v1.Patch("/regional/risk-assessments/{id}/status", s.handleRegionalUpdateStatus)
				v1.Get("/regional/stats", s.handleRegionalStats)
				v1.Get("/regional/location-breakdown", s.handleRegionalLocationBreakdown)
				v1.Get("/regional/export", s.handleRegionalExportCSV)


				pr.Get("/doctor/dashboard", s.handleDoctorDashboardGet)
				pr.Get("/doctor/prescription/{riskId}", s.handleDoctorPrescriptionContextGet)
				pr.Get("/doctor/treatment/{id}", s.handleDoctorTreatmentContextGet)
				pr.Post("/doctor/treatment", s.handleDoctorTreatmentCreate)
				pr.Post("/doctor/change-password", s.handleDoctorChangePassword)
				pr.Post("/doctor/prescription", s.handleDoctorPrescriptionGenerate)
				pr.Post("/actions/doctor/generate-prescription", s.handleDoctorPrescriptionAction)
				pr.Post("/actions/doctor/create-prescription", s.handleDoctorCreatePrescription)
				pr.Get("/patient/profile", s.handlePatientProfileGet)
				pr.Post("/patient/profile", s.handlePatientProfileUpdate)
				pr.Put("/patient/profile", s.handlePatientProfileUpdate)
				pr.Get("/patient/dashboard", s.handlePatientDashboard)
				pr.Get("/patient/history", s.handlePatientHistoryGet)
				pr.Post("/patient/history", s.handlePatientHistoryCreate)
				pr.Post("/patient/already-diagnosed", s.handlePatientAlreadyDiagnosed)
				pr.Get("/patient/journey", s.handlePatientJourney)
				pr.Get("/patient/reports", s.handlePatientReports)
				pr.Get("/patient/reports-with-analysis", s.handlePatientReportsAnalysis)
				pr.Post("/patient/contact", s.handlePatientContact)

				pr.Post("/maps/nearby-places", s.handleMapsNearbyPlaces)
				pr.Post("/ai/analyze-reports", s.handleAIAnalyzeReports)
				pr.Post("/ai/analyze-history", s.handleAIAnalyzeHistory)
				pr.Post("/upload/image", s.handleUploadImage)
				pr.Post("/upload/patient-avatar", s.handleUploadPatientAvatar)
				pr.Post("/patient/upload", s.handlePatientUpload)
				pr.Post("/patient/upload-prescription", s.handlePatientUploadPrescription)
				pr.Post("/patient/analyze", s.handlePatientAnalyze)

				// Regional Partner & Consultation Endpoints
				pr.Get("/regional/partners", s.handleRegionalPartnersList)
				pr.Post("/regional/partners", s.handleRegionalPartnerCreate)
				pr.Patch("/regional/partners/{id}", s.handleRegionalPartnerUpdate)
				pr.Put("/regional/partners/{id}", s.handleRegionalPartnerUpdate)
				pr.Delete("/regional/partners/{id}", s.handleRegionalPartnerDelete)
				pr.Post("/regional/consultations", s.handleConsultationInquiryCreate)
				pr.Get("/regional/consultations", s.handleConsultationInquiriesList)
				pr.Patch("/regional/consultations/{id}/status", s.handleConsultationInquiryStatusUpdate)
			})

		})

	})
}

func (s *Server) handleHealthCheck(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := contextWithTimeout(r.Context(), 2*time.Second)
	defer cancel()

	dbStatus := "healthy"
	if err := s.DB.Pool.Ping(ctx); err != nil {
		dbStatus = "unhealthy"
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"status":    "healthy",
		"database":  dbStatus,
		"timestamp": time.Now().UTC().Format(time.RFC3339),
		"version":   "1.2.0-phase2",
	})
}

// LoginRequest defines JSON payload for authentication.
type LoginRequest struct {
	Identifier string `json:"identifier"` // Email or PatientID
	Password   string `json:"password"`
}

// LoginResponse contains issued session details.
type LoginResponse struct {
	Token     string      `json:"token"`
	ExpiresAt string      `json:"expiresAt"`
	User      UserSummary `json:"user"`
}

type UserSummary struct {
	ID                 string      `json:"id"`
	Email              string      `json:"email"`
	Name               string      `json:"name"`
	Role               models.Role `json:"role"`
	Country            *string     `json:"country,omitempty"`
	MustChangePassword bool        `json:"mustChangePassword"`
}

func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
	var req LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if req.Identifier == "" || req.Password == "" {
		writeError(w, http.StatusBadRequest, "identifier and password are required")
		return
	}

	// 1. Try finding in Staff / Doctor / Admin accounts ("User")
	user, err := s.Repo.GetUserByEmail(r.Context(), req.Identifier)
	if err == nil && user != nil && user.Password != nil {
		valid, vErr := s.Verifier.VerifyPassword(req.Password, *user.Password)
		if vErr == nil && valid {
			// Login successful for staff
			userName := ""
			if user.FirstName != nil {
				userName = *user.FirstName
			}
			clerkID := user.ClerkID
			if clerkID == nil || *clerkID == "" {
				clerkID = &user.ID
			}
			token, tErr := s.TokenManager.GenerateTokenWithCountry(user.ID, clerkID, user.Email, userName, user.Role, nil, user.MustChangePassword, user.Country)
			if tErr != nil {
				writeError(w, http.StatusInternalServerError, "failed to generate session token")
				return
			}

			s.setSessionCookie(w, token)
			writeJSON(w, http.StatusOK, LoginResponse{
				Token:     token,
				ExpiresAt: time.Now().Add(s.Config.JWTExpiry).Format(time.RFC3339),
				User: UserSummary{
					ID:                 user.ID,
					Email:              user.Email,
					Name:               userName,
					Role:               user.Role,
					Country:            user.Country,
					MustChangePassword: user.MustChangePassword,
				},
			})
			return
		}
	}

	// 1b. Try finding in standalone Doctor accounts ("Doctor")
	doc, err := s.Repo.GetDoctorByEmail(r.Context(), req.Identifier)
	if err == nil && doc != nil && doc.Password != "" {
		valid, vErr := s.Verifier.VerifyPassword(req.Password, doc.Password)
		if vErr == nil && valid {
			token, tErr := s.TokenManager.GenerateTokenWithMustChange(doc.ID, nil, doc.Email, doc.Name, models.RoleDoctor, nil, doc.MustChangePassword)
			if tErr != nil {
				writeError(w, http.StatusInternalServerError, "failed to generate session token")
				return
			}

			s.setSessionCookie(w, token)
			writeJSON(w, http.StatusOK, LoginResponse{
				Token:     token,
				ExpiresAt: time.Now().Add(s.Config.JWTExpiry).Format(time.RFC3339),
				User: UserSummary{
					ID:                 doc.ID,
					Email:              doc.Email,
					Name:               doc.Name,
					Role:               models.RoleDoctor,
					MustChangePassword: doc.MustChangePassword,
				},
			})
			return
		}
	}

	// 2. Try finding in Patient accounts ("Patient")
	// Patient identifier can be email, patientId (e.g. "HCS-DEV-123"), or phone number
	var patient *models.Patient
	patient, err = s.Repo.GetPatientByPatientID(r.Context(), req.Identifier)
	if err != nil {
		patient, err = s.Repo.GetPatientByEmail(r.Context(), req.Identifier)
	}
	if err != nil {
		patient, err = s.Repo.GetPatientByPhone(r.Context(), req.Identifier)
	}

	if err == nil && patient != nil {
		isValidOTP := patient.OTPCode != nil && *patient.OTPCode == req.Password &&
			patient.OTPExpires != nil && time.Now().Before(*patient.OTPExpires)

		isValidPassword := false
		if patient.Password != "" {
			valid, vErr := s.Verifier.VerifyPassword(req.Password, patient.Password)
			if vErr == nil && valid {
				isValidPassword = true
			}
		}

		if isValidOTP || isValidPassword {
			if isValidOTP {
				_ = s.Repo.ClearPatientOTP(r.Context(), patient.ID)
			}

			// Login successful for patient
			email := ""
			if patient.Email != nil {
				email = *patient.Email
			}
			token, tErr := s.TokenManager.GenerateToken(patient.ID, email, patient.Name, models.RolePatient, patient.PatientID)
			if tErr != nil {
				writeError(w, http.StatusInternalServerError, "failed to generate session token")
				return
			}

			s.setSessionCookie(w, token)
			writeJSON(w, http.StatusOK, LoginResponse{
				Token:     token,
				ExpiresAt: time.Now().Add(s.Config.JWTExpiry).Format(time.RFC3339),
				User: UserSummary{
					ID:                 patient.ID,
					Email:              email,
					Name:               patient.Name,
					Role:               models.RolePatient,
					MustChangePassword: false,
				},
			})
			return
		}
	}

	writeError(w, http.StatusUnauthorized, "invalid credentials")
}

func (s *Server) handleMe(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "unauthenticated")
		return
	}

	res := map[string]any{
		"userId":             claims.UserID,
		"id":                 claims.UserID,
		"email":              claims.Email,
		"name":               claims.Name,
		"role":               claims.Role,
		"patientId":          claims.PatientID,
		"mustChangePassword": claims.MustChangePassword,
	}

	if claims.Role != models.RolePatient {
		if u, err := s.Repo.GetUserByID(r.Context(), claims.UserID); err == nil && u != nil {
			if u.FirstName != nil {
				res["firstName"] = *u.FirstName
			}
			if u.LastName != nil {
				res["lastName"] = *u.LastName
			}
			if u.Country != nil {
				res["country"] = *u.Country
			}
			if u.ImageURL != nil {
				res["imageUrl"] = *u.ImageURL
			}
			if u.Qualification != nil {
				res["qualification"] = *u.Qualification
			}
			if u.Experience != nil {
				res["experience"] = *u.Experience
			}
			res["mustChangePassword"] = u.MustChangePassword
		}
	}

	writeJSON(w, http.StatusOK, res)
}

func (s *Server) handleSession(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{}`))
		return
	}
	res := map[string]any{
		"user": map[string]any{
			"id":      claims.UserID,
			"email":   claims.Email,
			"name":    claims.Name,
			"role":    claims.Role,
			"country": claims.Country,
		},
		"expires": time.Now().Add(s.Config.JWTExpiry).Format(time.RFC3339),
	}
	writeJSON(w, http.StatusOK, res)
}

func (s *Server) setSessionCookie(w http.ResponseWriter, token string) {
	cookie := &http.Cookie{
		Name:     "healcancer_session",
		Value:    token,
		Path:     "/",
		Expires:  time.Now().Add(s.Config.JWTExpiry),
		HttpOnly: true,
		Secure:   s.Config.Environment == "production",
		SameSite: http.SameSiteLaxMode,
	}
	if s.Config.Environment == "production" {
		cookie.Domain = ".healcancersupport.com"
	}
	http.SetCookie(w, cookie)
}

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func contextWithTimeout(parent context.Context, d time.Duration) (context.Context, context.CancelFunc) {
	return context.WithTimeout(parent, d)
}
