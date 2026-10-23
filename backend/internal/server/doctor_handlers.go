package server

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
)

// DoctorProfileView represents doctor profile details in dashboard view responses.
type DoctorProfileView struct {
	ID                 string    `json:"id"`
	FirstName          string    `json:"firstName"`
	LastName           string    `json:"lastName"`
	Name               string    `json:"name"`
	Email              string    `json:"email"`
	Qualification      string    `json:"qualification"`
	Experience         int       `json:"experience"`
	MustChangePassword bool      `json:"mustChangePassword"`
	CreatedAt          time.Time `json:"createdAt"`
}

// DoctorDashboardResponse defines the response schema for GET /api/doctor/dashboard.
type DoctorDashboardResponse struct {
	Doctor          DoctorProfileView                  `json:"doctor"`
	PatientHistory  []models.PatientHistoryWithPatient `json:"patientHistory"`
	RiskAssessments []models.RiskAssessment            `json:"riskAssessments"`
}

// DoctorPrescriptionContextResponse defines the response schema for GET /api/doctor/prescription/{riskId}.
type DoctorPrescriptionContextResponse struct {
	Assessment *models.RiskAssessment `json:"assessment"`
	Doctor     DoctorProfileView      `json:"doctor"`
}

// DoctorTreatmentContextResponse defines the response schema for GET /api/doctor/treatment/{id}.
type DoctorTreatmentContextResponse struct {
	PatientHistory *models.PatientHistoryWithPatient `json:"patientHistory"`
}

// handleDoctorDashboardGet serves aggregated dashboard metrics and case rosters for doctor portal.
func (s *Server) handleDoctorDashboardGet(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}
	if claims.Role != models.RoleDoctor && claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden: Doctor portal requires DOCTOR or SUPERADMIN role")
		return
	}

	docProfile := s.resolveDoctorProfile(r, claims)

	patientHistory, err := s.Repo.ListRecentPatientHistories(r.Context(), 10, claims.UserID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to load patient records")
		return
	}

	riskAssessments, err := s.Repo.ListRiskAssessmentsByStatuses(r.Context(), []int{1, 2})
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to load risk assessments")
		return
	}

	writeJSON(w, http.StatusOK, DoctorDashboardResponse{
		Doctor:          docProfile,
		PatientHistory:  patientHistory,
		RiskAssessments: riskAssessments,
	})
}

// handleDoctorPrescriptionContextGet retrieves the clinical context needed by PrescriptionBuilderClient.
func (s *Server) handleDoctorPrescriptionContextGet(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}
	if claims.Role != models.RoleDoctor && claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden: Doctor portal requires DOCTOR or SUPERADMIN role")
		return
	}

	riskID := chi.URLParam(r, "riskId")
	if strings.TrimSpace(riskID) == "" {
		writeError(w, http.StatusBadRequest, "Missing risk assessment ID")
		return
	}

	assessment, err := s.Repo.GetRiskAssessmentByID(r.Context(), riskID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Risk assessment not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Failed to load risk assessment")
		return
	}

	docProfile := s.resolveDoctorProfile(r, claims)

	writeJSON(w, http.StatusOK, DoctorPrescriptionContextResponse{
		Assessment: assessment,
		Doctor:     docProfile,
	})
}

// handleDoctorTreatmentContextGet retrieves a patient history record for the treatment console.
func (s *Server) handleDoctorTreatmentContextGet(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}
	if claims.Role != models.RoleDoctor && claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden: Doctor portal requires DOCTOR or SUPERADMIN role")
		return
	}

	historyID := chi.URLParam(r, "id")
	if strings.TrimSpace(historyID) == "" {
		writeError(w, http.StatusBadRequest, "Missing patient history ID")
		return
	}

	history, err := s.Repo.GetPatientHistoryWithPatientByID(r.Context(), historyID, claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Patient record not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Failed to load patient history")
		return
	}

	writeJSON(w, http.StatusOK, DoctorTreatmentContextResponse{
		PatientHistory: history,
	})
}

// resolveDoctorProfile retrieves or constructs the doctor's profile information.
func (s *Server) resolveDoctorProfile(r *http.Request, claims *auth.UserClaims) DoctorProfileView {
	profile := DoctorProfileView{
		ID:        claims.UserID,
		Name:      claims.Name,
		Email:     claims.Email,
		CreatedAt: time.Now(),
	}

	// 1. Try finding user in "User" table
	u, err := s.Repo.GetUserByID(r.Context(), claims.UserID)
	if err == nil && u != nil {
		fn := ""
		if u.FirstName != nil {
			fn = *u.FirstName
		}
		ln := ""
		if u.LastName != nil {
			ln = *u.LastName
		}
		profile.FirstName = fn
		profile.LastName = ln
		if strings.TrimSpace(fn+" "+ln) != "" {
			profile.Name = strings.TrimSpace(fn + " " + ln)
		}
		profile.Email = u.Email
		if u.Qualification != nil {
			profile.Qualification = *u.Qualification
		}
		if u.Experience != nil {
			profile.Experience = *u.Experience
		}
		profile.MustChangePassword = u.MustChangePassword
		profile.CreatedAt = u.CreatedAt
		return profile
	}

	// 2. Fallback to "Doctor" table
	d, err := s.Repo.GetDoctorByID(r.Context(), claims.UserID)
	if err != nil {
		d, err = s.Repo.GetDoctorByEmail(r.Context(), claims.Email)
	}
	if err == nil && d != nil {
		profile.ID = d.ID
		profile.Name = d.Name
		profile.Email = d.Email
		profile.Qualification = d.Qualification
		profile.Experience = d.Experience
		profile.MustChangePassword = d.MustChangePassword
		profile.CreatedAt = d.CreatedAt

		parts := strings.Split(d.Name, " ")
		if len(parts) > 0 {
			profile.FirstName = parts[0]
		}
		if len(parts) > 1 {
			profile.LastName = strings.Join(parts[1:], " ")
		}
	}

	return profile
}
