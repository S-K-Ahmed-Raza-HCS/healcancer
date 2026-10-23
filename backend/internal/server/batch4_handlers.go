package server

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"fmt"
	"math/big"
	"net/http"
	"net/mail"
	"sort"
	"strings"
	"time"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
)

// generatePatientID generates an 8-digit randomized healthcare ID: HCS-XXXXXXXX (10000000 to 99999999).
func generatePatientID() (string, error) {
	minVal := big.NewInt(10000000)
	maxVal := big.NewInt(90000000) // 99999999 - 10000000 + 1
	n, err := rand.Int(rand.Reader, maxVal)
	if err != nil {
		return "", fmt.Errorf("generating secure random integer: %w", err)
	}
	num := new(big.Int).Add(minVal, n)
	return fmt.Sprintf("HCS-%d", num.Int64()), nil
}

// generateOTP generates a 4-digit numeric OTP string (1000 to 9999).
func generateOTP() (string, error) {
	n, err := rand.Int(rand.Reader, big.NewInt(9000))
	if err != nil {
		return "", fmt.Errorf("generating OTP: %w", err)
	}
	return fmt.Sprintf("%d", n.Int64()+1000), nil
}

// maskPatientID masks all digits except the last 2: HCS-12345678 -> HCS-******78.
func maskPatientID(patientID string) string {
	parts := strings.Split(patientID, "-")
	if len(parts) != 2 {
		return patientID
	}
	prefix := parts[0]
	digits := parts[1]
	if len(digits) <= 2 {
		return patientID
	}
	masked := strings.Repeat("*", len(digits)-2) + digits[len(digits)-2:]
	return fmt.Sprintf("%s-%s", prefix, masked)
}

// handlePatientRegister handles POST /api/patient/registration (Public).
func (s *Server) handlePatientRegister(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var req struct {
		FullName        string  `json:"fullName"`
		Email           *string `json:"email"`
		Phone           *string `json:"phone"`
		Password        string  `json:"password"`
		ConfirmPassword string  `json:"confirmPassword"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
		return
	}

	fullName := strings.TrimSpace(req.FullName)
	if len(fullName) < 2 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Full name must be at least 2 characters"})
		return
	}

	var email *string
	if req.Email != nil && strings.TrimSpace(*req.Email) != "" {
		em := strings.TrimSpace(*req.Email)
		if _, err := mail.ParseAddress(em); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid email address"})
			return
		}
		email = &em
	}

	var phone *string
	if req.Phone != nil && strings.TrimSpace(*req.Phone) != "" {
		ph := strings.TrimSpace(*req.Phone)
		if len(ph) < 10 {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Valid phone number required"})
			return
		}
		if len(ph) > 15 {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Phone number is too long"})
			return
		}
		phone = &ph
	}

	if email == nil && phone == nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Either Email or Phone number must be provided"})
		return
	}

	if len(req.Password) < 6 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Password must be at least 6 characters"})
		return
	}

	if req.Password != req.ConfirmPassword {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Passwords don't match"})
		return
	}

	// Uniqueness checks
	if email != nil {
		existing, err := s.Repo.GetPatientByEmail(r.Context(), *email)
		if err == nil && existing != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Email is already registered"})
			return
		}
	}
	if phone != nil {
		existing, err := s.Repo.GetPatientByPhone(r.Context(), *phone)
		if err == nil && existing != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Phone number is already registered"})
			return
		}
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), 12)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "An unexpected error occurred"})
		return
	}

	// Generate unique Patient ID
	var finalPatientID string
	for {
		pid, err := generatePatientID()
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "An unexpected error occurred"})
			return
		}
		existing, err := s.Repo.GetPatientByPatientID(r.Context(), pid)
		if err != nil && errors.Is(err, repository.ErrNotFound) || existing == nil {
			finalPatientID = pid
			break
		}
	}

	relation := "patient"
	patient := &models.Patient{
		ID:        uuid.New().String(),
		PatientID: &finalPatientID,
		Name:      fullName,
		Email:     email,
		Phone:     phone,
		Password:  string(hashedPassword),
		Relation:  &relation,
	}

	if _, err := s.Repo.CreatePatient(r.Context(), patient, "SYSTEM_REGISTRATION"); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "An unexpected error occurred"})
		return
	}

	writeJSON(w, http.StatusCreated, map[string]string{
		"message":   "Registration successful",
		"patientId": finalPatientID,
	})
}

// handlePatientExternalRegister handles POST /api/patient/external-registration (External / Partner).
func (s *Server) handlePatientExternalRegister(w http.ResponseWriter, r *http.Request) {
	// 1. Enforce server-side partner authentication before ANY database queries, OTP generation, or mutations
	expectedSecret := s.Config.PatientPartnerSecret
	if expectedSecret == "" {
		// Fail closed: partner registration is disabled/unconfigured on server
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized: Partner registration is not configured"})
		return
	}

	suppliedSecret := r.Header.Get("X-Partner-Secret")
	if suppliedSecret == "" || subtle.ConstantTimeCompare([]byte(suppliedSecret), []byte(expectedSecret)) != 1 {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized: Invalid or missing partner credentials"})
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var req struct {
		Name  string `json:"name"`
		Phone string `json:"phone"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing name or phone number"})
		return
	}

	name := strings.TrimSpace(req.Name)
	phone := strings.TrimSpace(req.Phone)
	if name == "" || phone == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing name or phone number"})
		return
	}

	otp, err := generateOTP()
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "An unexpected error occurred"})
		return
	}
	otpExpires := time.Now().Add(15 * time.Minute)

	// Check if patient exists by phone
	existing, err := s.Repo.GetPatientByPhone(r.Context(), phone)
	if err == nil && existing != nil {
		if err := s.Repo.UpdatePatientOTP(r.Context(), existing.ID, otp, otpExpires); err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "An unexpected error occurred"})
			return
		}
		pID := ""
		if existing.PatientID != nil {
			pID = *existing.PatientID
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"success":   true,
			"message":   "Existing patient updated with new OTP",
			"patientId": pID,
			"otp":       otp,
		})
		return
	}

	// New patient registration
	var finalPatientID string
	for {
		pid, err := generatePatientID()
		if err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "An unexpected error occurred"})
			return
		}
		existingPID, err := s.Repo.GetPatientByPatientID(r.Context(), pid)
		if err != nil && errors.Is(err, repository.ErrNotFound) || existingPID == nil {
			finalPatientID = pid
			break
		}
	}

	tempPassword := uuid.New().String()
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(tempPassword), 12)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "An unexpected error occurred"})
		return
	}

	relation := "patient"
	newPatient := &models.Patient{
		ID:         uuid.New().String(),
		PatientID:  &finalPatientID,
		Name:       name,
		Phone:      &phone,
		Password:   string(hashedPassword),
		OTPCode:    &otp,
		OTPExpires: &otpExpires,
		Relation:   &relation,
	}

	if _, err := s.Repo.CreatePatient(r.Context(), newPatient, "EXTERNAL_REGISTRATION"); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "An unexpected error occurred"})
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"success":   true,
		"message":   "Patient registered successfully",
		"patientId": finalPatientID,
		"otp":       otp,
	})
}

// handleUserRegisterAction handles POST /api/actions/register (Server Action parity for registerUser).
func (s *Server) handleUserRegisterAction(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var req struct {
		Name     string  `json:"name"`
		Email    *string `json:"email"`
		Phone    *string `json:"phone"`
		Relation *string `json:"relation"`
		Password string  `json:"password"`
	}

	// Handle both application/json and multipart form-data
	contentType := r.Header.Get("Content-Type")
	if strings.HasPrefix(contentType, "multipart/form-data") || strings.HasPrefix(contentType, "application/x-www-form-urlencoded") {
		if err := r.ParseMultipartForm(64 * 1024); err != nil {
			_ = r.ParseForm()
		}
		req.Name = r.FormValue("name")
		if em := r.FormValue("email"); strings.TrimSpace(em) != "" {
			req.Email = &em
		}
		if ph := r.FormValue("phone"); strings.TrimSpace(ph) != "" {
			req.Phone = &ph
		}
		if rel := r.FormValue("relation"); strings.TrimSpace(rel) != "" {
			req.Relation = &rel
		}
		req.Password = r.FormValue("password")
	} else {
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeJSON(w, http.StatusOK, map[string]any{"error": "Missing required fields"})
			return
		}
	}

	name := strings.TrimSpace(req.Name)
	if ((req.Email == nil || strings.TrimSpace(*req.Email) == "") && (req.Phone == nil || strings.TrimSpace(*req.Phone) == "")) ||
		strings.TrimSpace(req.Password) == "" || name == "" {
		writeJSON(w, http.StatusOK, map[string]any{"error": "Missing required fields"})
		return
	}

	if req.Email != nil && strings.TrimSpace(*req.Email) != "" {
		em := strings.TrimSpace(*req.Email)
		existing, err := s.Repo.GetPatientByEmail(r.Context(), em)
		if err == nil && existing != nil {
			writeJSON(w, http.StatusOK, map[string]any{"error": "User already exists with this email"})
			return
		}
	}

	if req.Phone != nil && strings.TrimSpace(*req.Phone) != "" {
		ph := strings.TrimSpace(*req.Phone)
		existing, err := s.Repo.GetPatientByPhone(r.Context(), ph)
		if err == nil && existing != nil {
			writeJSON(w, http.StatusOK, map[string]any{"error": "User already exists with this phone number"})
			return
		}
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), 10)
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]any{"error": "Failed to create user"})
		return
	}

	patientID, err := generatePatientID()
	if err != nil {
		writeJSON(w, http.StatusOK, map[string]any{"error": "Failed to create user"})
		return
	}

	relation := "patient"
	if req.Relation != nil && strings.TrimSpace(*req.Relation) != "" {
		relation = strings.TrimSpace(*req.Relation)
	}

	patient := &models.Patient{
		ID:        uuid.New().String(),
		PatientID: &patientID,
		Name:      name,
		Email:     req.Email,
		Phone:     req.Phone,
		Password:  string(hashedPassword),
		Relation:  &relation,
	}

	if _, err := s.Repo.CreatePatient(r.Context(), patient, "ACTION_REGISTER"); err != nil {
		writeJSON(w, http.StatusOK, map[string]any{"error": "Failed to create user"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"success": true})
}

// handlePatientRecoverID handles POST /api/patient/recover-id (Public).
func (s *Server) handlePatientRecoverID(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var req struct {
		EmailOrPhone string `json:"emailOrPhone"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid request body"})
		return
	}

	identifier := strings.TrimSpace(req.EmailOrPhone)
	if identifier == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Email or phone is required"})
		return
	}
	if len(identifier) > 255 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Input exceeds maximum allowed length"})
		return
	}

	// Validate format based on whether it is an email or phone number
	if strings.Contains(identifier, "@") {
		if _, err := mail.ParseAddress(identifier); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid email address format"})
			return
		}
	} else {
		cleaned := strings.TrimPrefix(identifier, "+")
		if len(cleaned) < 10 || len(cleaned) > 15 {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Invalid phone number format"})
			return
		}
	}

	// Perform internal lookup without leaking existence or sensitive identifiers
	if strings.Contains(identifier, "@") {
		_, _ = s.Repo.GetPatientByEmail(r.Context(), identifier)
	} else {
		_, _ = s.Repo.GetPatientByPhone(r.Context(), identifier)
	}

	// Consistent public response for BOTH existing and nonexistent accounts.
	// fullId is NEVER returned, eliminating recovery ID disclosure.
	writeJSON(w, http.StatusOK, map[string]string{
		"message": "If an account matching those details exists, recovery instructions have been processed.",
	})
}

// handlePatientProfileGet handles GET /api/patient/profile (PATIENT).
func (s *Server) handlePatientProfileGet(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	// Patient ownership enforced strictly from authenticated JWT claim
	patient, err := s.Repo.GetPatientByID(r.Context(), claims.UserID, claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			http.Error(w, "Patient not found", http.StatusNotFound)
			return
		}
		http.Error(w, "Internal Error", http.StatusInternalServerError)
		return
	}

	// Mask password before returning
	patient.Password = ""
	patient.OTPCode = nil
	patient.OTPExpires = nil

	writeJSON(w, http.StatusOK, patient)
}

// handlePatientProfileUpdate handles POST/PUT /api/patient/profile (PATIENT).
func (s *Server) handlePatientProfileUpdate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var req struct {
		FullName    string          `json:"fullName"`
		PhoneNumber *string         `json:"phoneNumber"`
		Gender      *string         `json:"gender"`
		DateOfBirth *string         `json:"dateOfBirth"`
		BloodGroup  *string         `json:"bloodGroup"`
		Address     json.RawMessage `json:"address"`
		Medical     *struct {
			ExistingConditions json.RawMessage `json:"existingConditions"`
			Allergies          json.RawMessage `json:"allergies"`
			FamilyHistory      any             `json:"familyHistory"`
			CurrentMedications json.RawMessage `json:"currentMedications"`
			PastSurgeries      json.RawMessage `json:"pastSurgeries"`
		} `json:"medical"`
		Lifestyle        json.RawMessage `json:"lifestyle"`
		EmergencyContact json.RawMessage `json:"emergencyContact"`
		ProfileImageURL  *string         `json:"profileImageUrl"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	name := strings.TrimSpace(req.FullName)
	if len(name) < 2 {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	var dob *time.Time
	if req.DateOfBirth != nil && strings.TrimSpace(*req.DateOfBirth) != "" {
		parsed, err := time.Parse(time.RFC3339, *req.DateOfBirth)
		if err != nil {
			parsed, err = time.Parse("2006-01-02", *req.DateOfBirth)
		}
		if err == nil {
			dob = &parsed
		}
	}

	var existingConditions, allergies, currentMedications, pastSurgeries, familyHistory json.RawMessage
	if req.Medical != nil {
		existingConditions = req.Medical.ExistingConditions
		allergies = req.Medical.Allergies
		currentMedications = req.Medical.CurrentMedications
		pastSurgeries = req.Medical.PastSurgeries
		if req.Medical.FamilyHistory != nil {
			familyHistory, _ = json.Marshal(req.Medical.FamilyHistory)
		}
	}

	p := &models.Patient{
		Name:               name,
		PhoneNumber:        req.PhoneNumber,
		Gender:             req.Gender,
		DateOfBirth:        dob,
		BloodGroup:         req.BloodGroup,
		Address:            req.Address,
		ExistingConditions: existingConditions,
		Allergies:          allergies,
		FamilyHistory:      familyHistory,
		CurrentMedications: currentMedications,
		PastSurgeries:      pastSurgeries,
		Lifestyle:          req.Lifestyle,
		EmergencyContact:   req.EmergencyContact,
		ProfileImageURL:    req.ProfileImageURL,
	}

	// Strictly update patient associated with authenticated claims.UserID
	updated, err := s.Repo.UpdatePatientProfile(r.Context(), claims.UserID, p, claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			http.Error(w, "Patient not found", http.StatusNotFound)
			return
		}
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	updated.Password = ""
	updated.OTPCode = nil
	updated.OTPExpires = nil

	writeJSON(w, http.StatusOK, updated)
}

// handlePatientDashboard handles GET /api/patient/dashboard (PATIENT).
func (s *Server) handlePatientDashboard(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	data, err := s.Repo.GetPatientDashboard(r.Context(), claims.UserID, claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			http.Error(w, "Patient not found", http.StatusNotFound)
			return
		}
		http.Error(w, "Internal Error", http.StatusInternalServerError)
		return
	}

	writeJSON(w, http.StatusOK, data)
}

// handlePatientHistoryGet handles GET /api/patient/history (PATIENT).
func (s *Server) handlePatientHistoryGet(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.UserID == "" || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	history, err := s.Repo.GetPatientHistoryByPatientID(r.Context(), claims.UserID, claims.UserID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeJSON(w, http.StatusOK, map[string]any{"history": nil})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"history": history})
}

// handlePatientHistoryCreate handles POST /api/patient/history (PATIENT).
func (s *Server) handlePatientHistoryCreate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.UserID == "" || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var req struct {
		SubmissionType        string          `json:"submissionType"`
		IsAlreadyDiagnosed    *bool           `json:"isAlreadyDiagnosed"`
		CancerStage           *string         `json:"cancerStage"`
		PrescriptionFiles     json.RawMessage `json:"prescriptionFiles"`
		CloudinaryURLs        json.RawMessage `json:"cloudinaryUrls"`
		ConsultationRequested *bool           `json:"consultationRequested"`
		AnalysisDetails       *struct {
			DrugExtracts         json.RawMessage `json:"drugExtracts"`
			DiagnosticProcedures json.RawMessage `json:"diagnosticProcedures"`
			SurgicalRadiation    json.RawMessage `json:"surgicalRadiation"`
		} `json:"analysisDetails"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": "Invalid data"})
		return
	}

	subType := models.SubmissionType(req.SubmissionType)
	if subType != models.SubmissionDiagnosed &&
		subType != models.SubmissionPrescriptionUpload &&
		subType != models.SubmissionConsultation {
		writeJSON(w, http.StatusBadRequest, map[string]any{"error": "Invalid data"})
		return
	}

	// Check if history already exists
	existing, err := s.Repo.GetPatientHistoryByPatientID(r.Context(), claims.UserID, claims.UserID)
	if err == nil && existing != nil {
		writeJSON(w, http.StatusConflict, map[string]string{"error": "Patient history already submitted"})
		return
	}

	h := &models.PatientHistory{
		ID:                    uuid.New().String(),
		PatientID:             claims.UserID,
		SubmissionType:        subType,
		IsAlreadyDiagnosed:    req.IsAlreadyDiagnosed,
		CancerStage:           req.CancerStage,
		PrescriptionFiles:     req.PrescriptionFiles,
		CloudinaryURLs:        req.CloudinaryURLs,
		ConsultationRequested: req.ConsultationRequested,
		PatientName:           claims.Name,
		Status:                models.HistoryPending,
	}

	var details *models.PatientHistoryDetails
	if req.AnalysisDetails != nil {
		details = &models.PatientHistoryDetails{
			ID:                   uuid.New().String(),
			DrugExtracts:         req.AnalysisDetails.DrugExtracts,
			DiagnosticProcedures: req.AnalysisDetails.DiagnosticProcedures,
			SurgicalRadiation:    req.AnalysisDetails.SurgicalRadiation,
		}
	}

	created, err := s.Repo.CreatePatientHistoryWithDetails(r.Context(), h, details, claims.UserID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"success": true,
		"history": created,
	})
}

// handlePatientAlreadyDiagnosed handles POST /api/patient/already-diagnosed (PATIENT).
func (s *Server) handlePatientAlreadyDiagnosed(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.UserID == "" || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized: Please sign in"})
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var req struct {
		PatientName        string  `json:"patientName"`
		Age                any     `json:"age"`
		Gender             string  `json:"gender"`
		Weight             any     `json:"weight"`
		KnownDiseases      *string `json:"knownDiseases"`
		AdditionalNotes    *string `json:"additionalNotes"`
		IsAlreadyDiagnosed *bool   `json:"isAlreadyDiagnosed"`
		CancerStage        *string `json:"cancerStage"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	patientName := strings.TrimSpace(req.PatientName)
	gender := strings.TrimSpace(req.Gender)
	if patientName == "" || gender == "" || req.IsAlreadyDiagnosed == nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	age := 0
	switch a := req.Age.(type) {
	case float64:
		age = int(a)
	case string:
		_, _ = fmt.Sscanf(a, "%d", &age)
	}
	if age <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	if *req.IsAlreadyDiagnosed && (req.CancerStage == nil || strings.TrimSpace(*req.CancerStage) == "") {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Cancer stage is required when diagnosed"})
		return
	}

	var weight *float64
	switch wVal := req.Weight.(type) {
	case float64:
		weight = &wVal
	case string:
		var f float64
		if _, err := fmt.Sscanf(wVal, "%f", &f); err == nil && f > 0 {
			weight = &f
		}
	}

	history := &models.PatientHistory{
		ID:                 uuid.New().String(),
		PatientID:          claims.UserID,
		PatientName:        patientName,
		Age:                age,
		Gender:             gender,
		Weight:             weight,
		KnownDiseases:      req.KnownDiseases,
		AdditionalNotes:    req.AdditionalNotes,
		IsAlreadyDiagnosed: req.IsAlreadyDiagnosed,
		CancerStage:        req.CancerStage,
		SubmissionType:     models.SubmissionDiagnosed,
		Status:             models.HistoryPending,
	}

	saved, err := s.Repo.UpsertPatientHistory(r.Context(), history, claims.UserID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success":   true,
		"historyId": saved.ID,
	})
}

// handlePatientContact handles POST /api/patient/contact (PATIENT).
func (s *Server) handlePatientContact(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.UserID == "" || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized: Please sign in"})
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var req struct {
		PatientName     string  `json:"patientName"`
		Age             any     `json:"age"`
		Gender          string  `json:"gender"`
		Weight          any     `json:"weight"`
		KnownDiseases   *string `json:"knownDiseases"`
		AdditionalNotes *string `json:"additionalNotes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	patientName := strings.TrimSpace(req.PatientName)
	gender := strings.TrimSpace(req.Gender)
	if patientName == "" || gender == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	age := 0
	switch a := req.Age.(type) {
	case float64:
		age = int(a)
	case string:
		_, _ = fmt.Sscanf(a, "%d", &age)
	}
	if age <= 0 {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	var weight *float64
	switch wVal := req.Weight.(type) {
	case float64:
		weight = &wVal
	case string:
		var f float64
		if _, err := fmt.Sscanf(wVal, "%f", &f); err == nil && f > 0 {
			weight = &f
		}
	}

	consultationRequested := true
	history := &models.PatientHistory{
		ID:                    uuid.New().String(),
		PatientID:             claims.UserID,
		PatientName:           patientName,
		Age:                   age,
		Gender:                gender,
		Weight:                weight,
		KnownDiseases:         req.KnownDiseases,
		AdditionalNotes:       req.AdditionalNotes,
		ConsultationRequested: &consultationRequested,
		SubmissionType:        models.SubmissionConsultation,
		Status:                models.HistoryPending,
	}

	saved, err := s.Repo.UpsertPatientHistory(r.Context(), history, claims.UserID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"success":   true,
		"historyId": saved.ID,
	})
}

// Milestone models an oncology treatment pathway stage.
type Milestone struct {
	ID          string `json:"id"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Percentage  int    `json:"percentage"`
	Status      string `json:"status"` // "completed" | "active" | "upcoming"
	Color       string `json:"color"`
}

// JourneyEvent models a clinical timeline milestone event.
type JourneyEvent struct {
	ID          string `json:"id"`
	Date        string `json:"date"`
	Type        string `json:"type"`
	Title       string `json:"title"`
	Description string `json:"description"`
	Status      string `json:"status"`
	HealthScore int    `json:"healthScore"`
	SourceRefID string `json:"sourceRefId"`
}

// handlePatientJourney handles GET /api/patient/journey (PATIENT).
func (s *Server) handlePatientJourney(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	userId := claims.UserID
	userEmail := claims.Email

	history, err := s.Repo.ListPatientHistories(r.Context(), userId)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	assessments, err := s.Repo.ListRiskAssessmentsByEmail(r.Context(), userEmail)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	prescriptions, err := s.Repo.ListPrescriptionRecordsByAssessmentEmail(r.Context(), userEmail)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	analyses, err := s.Repo.ListReportAnalysesByPatientID(r.Context(), userId)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	hasRiskAssessment := len(assessments) > 0
	hasConsultation := len(prescriptions) > 0

	hasTreatment := len(history) > 0
	treatmentEventsCount := len(history)
	for _, p := range prescriptions {
		if len(p.Tests) > 0 && string(p.Tests) != "{}" {
			hasTreatment = true
			treatmentEventsCount++
		}
	}

	hasReports := len(history) > 0
	reportEventsCount := len(history)

	hasAnalysis := len(analyses) > 0
	recoveryMet := false
	improvementScore := 0
	analysisConfidence := 0

	if hasAnalysis && len(analyses[0].Analysis) > 0 {
		var aData struct {
			Confidence     *float64 `json:"confidence"`
			Improvement    *bool    `json:"improvement"`
			Status         string   `json:"status"`
			Severity       string   `json:"severity"`
			RiskLevel      string   `json:"riskLevel"`
			CriticalIssues []any    `json:"criticalIssues"`
		}
		_ = json.Unmarshal(analyses[0].Analysis, &aData)

		if aData.Confidence != nil {
			analysisConfidence = int(*aData.Confidence * 100)
		} else {
			analysisConfidence = 85
		}

		isImproved := (aData.Improvement != nil && *aData.Improvement) || aData.Status == "improving"
		notHighRisk := aData.Severity != "high" && aData.RiskLevel != "HIGH"
		criticalEmpty := len(aData.CriticalIssues) == 0

		if isImproved && notHighRisk && criticalEmpty {
			recoveryMet = true
			improvementScore = 100
		} else if isImproved {
			improvementScore = 60
		} else {
			improvementScore = 30
		}
	}

	stageStatus := []bool{hasRiskAssessment, hasConsultation, hasTreatment, hasReports, hasAnalysis, recoveryMet}
	latestActiveIndex := -1
	for i := 5; i >= 0; i-- {
		if stageStatus[i] {
			latestActiveIndex = i
			break
		}
	}

	treatPct := min(100, treatmentEventsCount*33)
	reportsPct := min(100, reportEventsCount*25)

	buildMilestone := func(index int, id, title, desc string, fillLogic int, colorClass string) Milestone {
		status := "upcoming"
		fallbackNoAnalysis := !hasAnalysis && (id == "monitoring" || id == "recovery")
		fallbackNoReports := !hasReports && index > 1

		if fallbackNoAnalysis || fallbackNoReports {
			return Milestone{ID: id, Title: title, Description: desc, Percentage: 0, Status: "upcoming", Color: "text-slate-400"}
		}

		if index == latestActiveIndex {
			status = "active"
		} else if index < latestActiveIndex && stageStatus[index] {
			status = "completed"
		}

		pct := fillLogic
		if status == "completed" {
			pct = 100
		} else if status == "upcoming" {
			pct = 0
		}

		return Milestone{
			ID:          id,
			Title:       title,
			Description: desc,
			Percentage:  pct,
			Status:      status,
			Color:       colorClass,
		}
	}

	milestones := []Milestone{
		buildMilestone(0, "assessment", "Assessment", "Initial risk profiling", 100, "text-blue-500"),
		buildMilestone(1, "consultation", "Consultation", "Doctor engagement", 100, "text-emerald-500"),
		buildMilestone(2, "treatment", "Treatment", "Medical protocols", treatPct, "text-purple-500"),
		buildMilestone(3, "reports", "Reports", "Review of diagnostics", reportsPct, "text-amber-500"),
		buildMilestone(4, "monitoring", "Monitoring", "Algorithmic tracking", analysisConfidence, "text-rose-500"),
		buildMilestone(5, "recovery", "Recovery", "Health stabilization", improvementScore, "text-indigo-500"),
	}

	events := []JourneyEvent{}
	for _, h := range history {
		title := "Medical Report"
		if h.SubmissionType == models.SubmissionPrescriptionUpload {
			title = "Prescription Uploaded"
		}
		desc := "Analysis report submitted to system."
		if h.AdditionalNotes != nil && *h.AdditionalNotes != "" {
			desc = *h.AdditionalNotes
		}
		status := "completed"
		if h.Status == models.HistoryPending || h.Status == models.HistoryInReview {
			status = "upcoming"
		}
		events = append(events, JourneyEvent{
			ID:          fmt.Sprintf("hist-%s", h.ID),
			Date:        h.CreatedAt.UTC().Format("2006-01-02T15:04:05.999Z"),
			Type:        "report",
			Title:       title,
			Description: desc,
			Status:      status,
			HealthScore: 70,
			SourceRefID: h.ID,
		})
	}

	for _, a := range assessments {
		desc := "Risk assessment questionnaire completed."
		if a.RecommendedAction != "" {
			desc = a.RecommendedAction
		}
		score := 70
		if a.Score != nil {
			score = *a.Score
		}
		events = append(events, JourneyEvent{
			ID:          fmt.Sprintf("assess-%s", a.ID),
			Date:        a.CreatedAt.UTC().Format("2006-01-02T15:04:05.999Z"),
			Type:        "assessment",
			Title:       "Risk Assessment Complete",
			Description: desc,
			Status:      "completed",
			HealthScore: score,
			SourceRefID: a.ID,
		})
	}

	for _, p := range prescriptions {
		desc := "Consultation with a verified specialist."
		if p.Notes != nil && *p.Notes != "" {
			desc = *p.Notes
		}
		events = append(events, JourneyEvent{
			ID:          fmt.Sprintf("presc-%s", p.ID),
			Date:        p.CreatedAt.UTC().Format("2006-01-02T15:04:05.999Z"),
			Type:        "consultation",
			Title:       "Doctor Consultation",
			Description: desc,
			Status:      "completed",
			HealthScore: 75,
			SourceRefID: p.ID,
		})
	}

	sort.Slice(events, func(i, j int) bool {
		return events[i].Date > events[j].Date
	})

	writeJSON(w, http.StatusOK, map[string]any{
		"events":     events,
		"milestones": milestones,
	})
}

// handlePatientReports handles GET /api/patient/reports (PATIENT).
func (s *Server) handlePatientReports(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	userId := claims.UserID
	userEmail := claims.Email

	history, err := s.Repo.ListPatientHistories(r.Context(), userId)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	assessment, _ := s.Repo.GetFirstRiskAssessmentByEmail(r.Context(), userEmail)

	type ReportItem struct {
		ID     string    `json:"id"`
		Date   time.Time `json:"date"`
		Title  string    `json:"title"`
		Type   string    `json:"type"`
		Status string    `json:"status"`
	}

	reports := make([]ReportItem, len(history))
	for i, item := range history {
		title := "Diagnosis Report"
		if item.SubmissionType == models.SubmissionPrescriptionUpload {
			title = "Prescription Uploaded"
		}
		reports[i] = ReportItem{
			ID:     item.ID,
			Date:   item.CreatedAt,
			Title:  title,
			Type:   "report",
			Status: string(item.Status),
		}
	}

	events := make([]ReportItem, len(reports))
	copy(events, reports)

	var assessmentDate *time.Time
	if assessment != nil {
		events = append(events, ReportItem{
			ID:     assessment.ID,
			Date:   assessment.CreatedAt,
			Title:  "Initial Risk Assessment",
			Type:   "risk_assessment",
			Status: assessment.Bucket,
		})
		assessmentDate = &assessment.CreatedAt
	}

	sort.Slice(events, func(i, j int) bool {
		return events[i].Date.After(events[j].Date)
	})

	recentReports := reports
	if len(recentReports) > 2 {
		recentReports = recentReports[:2]
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"events":             events,
		"riskAssessmentDate": assessmentDate,
		"recentReports":      recentReports,
	})
}

// handlePatientReportsAnalysis handles GET /api/patient/reports-with-analysis (PATIENT).
func (s *Server) handlePatientReportsAnalysis(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil || claims.Role != models.RolePatient {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	userId := claims.UserID
	userEmail := claims.Email

	history, err := s.Repo.ListPatientHistories(r.Context(), userId)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Internal Server Error"})
		return
	}

	assessment, _ := s.Repo.GetFirstRiskAssessmentByEmail(r.Context(), userEmail)

	existingAnalysis, _ := s.Repo.GetReportAnalysisByPatientID(r.Context(), userId)

	var finalAnalysis any
	isCached := true

	if existingAnalysis != nil && len(existingAnalysis.Analysis) > 0 {
		var parsed any
		if err := json.Unmarshal(existingAnalysis.Analysis, &parsed); err == nil {
			finalAnalysis = parsed
		}
	}

	if finalAnalysis == nil {
		isCached = false
		finalAnalysis = map[string]any{
			"summary":        "We are currently processing your medical records to provide personalized insights.",
			"riskLevel":      0,
			"issues":         []string{"Analysis in progress"},
			"improvements":   []string{"Checking for trends"},
			"stabilityTrend": []any{},
			"nextSteps":      []string{"Keep your profile updated"},
		}
	}

	type ReportItem struct {
		ID     string    `json:"id"`
		Date   time.Time `json:"date"`
		Title  string    `json:"title"`
		Status string    `json:"status"`
	}

	reports := make([]ReportItem, len(history))
	for i, h := range history {
		title := "Report"
		if h.SubmissionType == models.SubmissionPrescriptionUpload {
			title = "Prescription"
		}
		reports[i] = ReportItem{
			ID:     h.ID,
			Date:   h.CreatedAt,
			Title:  title,
			Status: string(h.Status),
		}
	}

	type EventItem struct {
		ID     string `json:"id"`
		Date   string `json:"date"`
		Title  string `json:"title"`
		Type   string `json:"type"`
		Status string `json:"status"`
	}

	events := []EventItem{}
	for _, h := range history {
		title := "Diagnosis Report"
		if h.SubmissionType == models.SubmissionPrescriptionUpload {
			title = "Prescription"
		}
		events = append(events, EventItem{
			ID:     h.ID,
			Date:   h.CreatedAt.UTC().Format("2006-01-02T15:04:05.999Z"),
			Title:  title,
			Type:   "report",
			Status: string(h.Status),
		})
	}

	if assessment != nil {
		events = append(events, EventItem{
			ID:     assessment.ID,
			Date:   assessment.CreatedAt.UTC().Format("2006-01-02T15:04:05.999Z"),
			Title:  "Risk Assessment",
			Type:   "risk_assessment",
			Status: assessment.Bucket,
		})
	}

	sort.Slice(events, func(i, j int) bool {
		return events[i].Date > events[j].Date
	})

	writeJSON(w, http.StatusOK, map[string]any{
		"reports":  reports,
		"events":   events,
		"analysis": finalAnalysis,
		"isCached": isCached,
	})
}
