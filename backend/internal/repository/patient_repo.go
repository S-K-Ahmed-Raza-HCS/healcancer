package repository

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"healcancer/backend/internal/models"
)

// CreatePatient inserts a new patient record into "Patient".
func (r *Repository) CreatePatient(ctx context.Context, p *models.Patient, actorID string) (*models.Patient, error) {
	if p.ID == "" {
		p.ID = uuid.New().String()
	}
	now := time.Now()
	p.CreatedAt = now
	p.UpdatedAt = now

	query := `
		INSERT INTO "Patient" (
			"id", "patientId", "name", "email", "phone", "password", "relation", 
			"otpCode", "otpExpires", "profileImageUrl", "phoneNumber", "gender", 
			"dateOfBirth", "bloodGroup", "address", "existingConditions", "allergies", 
			"familyHistory", "currentMedications", "pastSurgeries", "lifestyle", 
			"emergencyContact", "createdAt", "updatedAt"
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 
			$16, $17, $18, $19, $20, $21, $22, $23, $24
		)
		RETURNING "id", "createdAt", "updatedAt";
	`

	err := r.pool.QueryRow(ctx, query,
		p.ID, p.PatientID, p.Name, p.Email, p.Phone, p.Password, p.Relation,
		p.OTPCode, p.OTPExpires, p.ProfileImageURL, p.PhoneNumber, p.Gender,
		p.DateOfBirth, p.BloodGroup, p.Address, p.ExistingConditions, p.Allergies,
		p.FamilyHistory, p.CurrentMedications, p.PastSurgeries, p.Lifestyle,
		p.EmergencyContact, p.CreatedAt, p.UpdatedAt,
	).Scan(&p.ID, &p.CreatedAt, &p.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("inserting patient: %w", err)
	}

	r.LogAudit("CREATE", "Patient", p.ID, actorID, nil)
	return p, nil
}

// GetPatientByID retrieves a patient by primary key ID.
func (r *Repository) GetPatientByID(ctx context.Context, id string, actorID string) (*models.Patient, error) {
	query := `
		SELECT "id", "patientId", "name", "email", "phone", "password", "relation", 
		       "otpCode", "otpExpires", "profileImageUrl", "phoneNumber", "gender", 
		       "dateOfBirth", "bloodGroup", "address", "existingConditions", "allergies", 
		       "familyHistory", "currentMedications", "pastSurgeries", "lifestyle", 
		       "emergencyContact", "createdAt", "updatedAt"
		FROM "Patient"
		WHERE "id" = $1;
	`

	var p models.Patient
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&p.ID, &p.PatientID, &p.Name, &p.Email, &p.Phone, &p.Password, &p.Relation,
		&p.OTPCode, &p.OTPExpires, &p.ProfileImageURL, &p.PhoneNumber, &p.Gender,
		&p.DateOfBirth, &p.BloodGroup, &p.Address, &p.ExistingConditions, &p.Allergies,
		&p.FamilyHistory, &p.CurrentMedications, &p.PastSurgeries, &p.Lifestyle,
		&p.EmergencyContact, &p.CreatedAt, &p.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying patient by id: %w", err)
	}

	r.LogAudit("READ", "Patient", p.ID, actorID, nil)
	return &p, nil
}

// GetPatientByEmail queries a patient by registered email address.
func (r *Repository) GetPatientByEmail(ctx context.Context, email string) (*models.Patient, error) {
	query := `
		SELECT "id", "patientId", "name", "email", "phone", "password", "relation", 
		       "otpCode", "otpExpires", "profileImageUrl", "phoneNumber", "gender", 
		       "dateOfBirth", "bloodGroup", "address", "existingConditions", "allergies", 
		       "familyHistory", "currentMedications", "pastSurgeries", "lifestyle", 
		       "emergencyContact", "createdAt", "updatedAt"
		FROM "Patient"
		WHERE "email" = $1;
	`

	var p models.Patient
	err := r.pool.QueryRow(ctx, query, email).Scan(
		&p.ID, &p.PatientID, &p.Name, &p.Email, &p.Phone, &p.Password, &p.Relation,
		&p.OTPCode, &p.OTPExpires, &p.ProfileImageURL, &p.PhoneNumber, &p.Gender,
		&p.DateOfBirth, &p.BloodGroup, &p.Address, &p.ExistingConditions, &p.Allergies,
		&p.FamilyHistory, &p.CurrentMedications, &p.PastSurgeries, &p.Lifestyle,
		&p.EmergencyContact, &p.CreatedAt, &p.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying patient by email: %w", err)
	}

	return &p, nil
}

// GetPatientByPatientID queries a patient by healthcare ID (e.g. "HCS-DEV-123").
func (r *Repository) GetPatientByPatientID(ctx context.Context, patientID string) (*models.Patient, error) {
	query := `
		SELECT "id", "patientId", "name", "email", "phone", "password", "relation", 
		       "otpCode", "otpExpires", "profileImageUrl", "phoneNumber", "gender", 
		       "dateOfBirth", "bloodGroup", "address", "existingConditions", "allergies", 
		       "familyHistory", "currentMedications", "pastSurgeries", "lifestyle", 
		       "emergencyContact", "createdAt", "updatedAt"
		FROM "Patient"
		WHERE "patientId" = $1;
	`

	var p models.Patient
	err := r.pool.QueryRow(ctx, query, patientID).Scan(
		&p.ID, &p.PatientID, &p.Name, &p.Email, &p.Phone, &p.Password, &p.Relation,
		&p.OTPCode, &p.OTPExpires, &p.ProfileImageURL, &p.PhoneNumber, &p.Gender,
		&p.DateOfBirth, &p.BloodGroup, &p.Address, &p.ExistingConditions, &p.Allergies,
		&p.FamilyHistory, &p.CurrentMedications, &p.PastSurgeries, &p.Lifestyle,
		&p.EmergencyContact, &p.CreatedAt, &p.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying patient by patientId: %w", err)
	}

	return &p, nil
}

// CreateReportAnalysis stores Gemini AI diagnostic analysis for a patient.
func (r *Repository) CreateReportAnalysis(ctx context.Context, ra *models.ReportAnalysis, actorID string) (*models.ReportAnalysis, error) {
	if ra.ID == "" {
		ra.ID = uuid.New().String()
	}
	now := time.Now()
	ra.CreatedAt = now
	ra.UpdatedAt = now
	if ra.LastAnalyzedAt.IsZero() {
		ra.LastAnalyzedAt = now
	}
	if ra.Version == 0 {
		ra.Version = 1
	}

	query := `
		INSERT INTO "ReportAnalysis" (
			"id", "patientId", "lastAnalyzedAt", "reportIds", "analysis", 
			"version", "createdAt", "updatedAt"
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		ON CONFLICT ("patientId") DO UPDATE SET
			"lastAnalyzedAt" = EXCLUDED."lastAnalyzedAt",
			"reportIds" = EXCLUDED."reportIds",
			"analysis" = EXCLUDED."analysis",
			"version" = "ReportAnalysis"."version" + 1,
			"updatedAt" = EXCLUDED."updatedAt"
		RETURNING "id", "version", "createdAt", "updatedAt";
	`

	err := r.pool.QueryRow(ctx, query,
		ra.ID, ra.PatientID, ra.LastAnalyzedAt, ra.ReportIDs, ra.Analysis,
		ra.Version, ra.CreatedAt, ra.UpdatedAt,
	).Scan(&ra.ID, &ra.Version, &ra.CreatedAt, &ra.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("saving report analysis: %w", err)
	}

	r.LogAudit("WRITE", "ReportAnalysis", ra.ID, actorID, map[string]any{"patientId": ra.PatientID, "version": ra.Version})
	return ra, nil
}

// GetPatientByPhone queries a patient by phone number.
func (r *Repository) GetPatientByPhone(ctx context.Context, phone string) (*models.Patient, error) {
	query := `
		SELECT "id", "patientId", "name", "email", "phone", "password", "relation", 
		       "otpCode", "otpExpires", "profileImageUrl", "phoneNumber", "gender", 
		       "dateOfBirth", "bloodGroup", "address", "existingConditions", "allergies", 
		       "familyHistory", "currentMedications", "pastSurgeries", "lifestyle", 
		       "emergencyContact", "createdAt", "updatedAt"
		FROM "Patient"
		WHERE "phone" = $1;
	`

	var p models.Patient
	err := r.pool.QueryRow(ctx, query, phone).Scan(
		&p.ID, &p.PatientID, &p.Name, &p.Email, &p.Phone, &p.Password, &p.Relation,
		&p.OTPCode, &p.OTPExpires, &p.ProfileImageURL, &p.PhoneNumber, &p.Gender,
		&p.DateOfBirth, &p.BloodGroup, &p.Address, &p.ExistingConditions, &p.Allergies,
		&p.FamilyHistory, &p.CurrentMedications, &p.PastSurgeries, &p.Lifestyle,
		&p.EmergencyContact, &p.CreatedAt, &p.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying patient by phone: %w", err)
	}

	return &p, nil
}

// UpdatePatientOTP updates the OTP code and expiration for external login/registration.
func (r *Repository) UpdatePatientOTP(ctx context.Context, id, otp string, otpExpires time.Time) error {
	query := `
		UPDATE "Patient"
		SET "otpCode" = $1, "otpExpires" = $2, "updatedAt" = NOW()
		WHERE "id" = $3;
	`
	cmd, err := r.pool.Exec(ctx, query, otp, otpExpires, id)
	if err != nil {
		return fmt.Errorf("updating patient OTP: %w", err)
	}
	if cmd.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// UpdatePatientProfile updates editable profile fields for a patient.
func (r *Repository) UpdatePatientProfile(ctx context.Context, id string, p *models.Patient, actorID string) (*models.Patient, error) {
	query := `
		UPDATE "Patient"
		SET "name" = COALESCE($1, "name"),
		    "phoneNumber" = $2,
		    "gender" = $3,
		    "dateOfBirth" = $4,
		    "bloodGroup" = $5,
		    "address" = COALESCE($6, "address"),
		    "existingConditions" = COALESCE($7, "existingConditions"),
		    "allergies" = COALESCE($8, "allergies"),
		    "familyHistory" = COALESCE($9, "familyHistory"),
		    "currentMedications" = COALESCE($10, "currentMedications"),
		    "pastSurgeries" = COALESCE($11, "pastSurgeries"),
		    "lifestyle" = COALESCE($12, "lifestyle"),
		    "emergencyContact" = COALESCE($13, "emergencyContact"),
		    "profileImageUrl" = COALESCE($14, "profileImageUrl"),
		    "updatedAt" = NOW()
		WHERE "id" = $15
		RETURNING "id", "patientId", "name", "email", "phone", "password", "relation", 
		          "otpCode", "otpExpires", "profileImageUrl", "phoneNumber", "gender", 
		          "dateOfBirth", "bloodGroup", "address", "existingConditions", "allergies", 
		          "familyHistory", "currentMedications", "pastSurgeries", "lifestyle", 
		          "emergencyContact", "createdAt", "updatedAt";
	`

	var updated models.Patient
	err := r.pool.QueryRow(ctx, query,
		p.Name, p.PhoneNumber, p.Gender, p.DateOfBirth, p.BloodGroup,
		p.Address, p.ExistingConditions, p.Allergies, p.FamilyHistory,
		p.CurrentMedications, p.PastSurgeries, p.Lifestyle, p.EmergencyContact,
		p.ProfileImageURL, id,
	).Scan(
		&updated.ID, &updated.PatientID, &updated.Name, &updated.Email, &updated.Phone,
		&updated.Password, &updated.Relation, &updated.OTPCode, &updated.OTPExpires,
		&updated.ProfileImageURL, &updated.PhoneNumber, &updated.Gender,
		&updated.DateOfBirth, &updated.BloodGroup, &updated.Address,
		&updated.ExistingConditions, &updated.Allergies, &updated.FamilyHistory,
		&updated.CurrentMedications, &updated.PastSurgeries, &updated.Lifestyle,
		&updated.EmergencyContact, &updated.CreatedAt, &updated.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("updating patient profile: %w", err)
	}

	r.LogAudit("UPDATE", "Patient", updated.ID, actorID, nil)
	return &updated, nil
}

// ClearPatientOTP clears the OTP code and expiration for a patient after successful authentication.
func (r *Repository) ClearPatientOTP(ctx context.Context, id string) error {
	query := `
		UPDATE "Patient"
		SET "otpCode" = NULL, "otpExpires" = NULL, "updatedAt" = NOW()
		WHERE "id" = $1;
	`
	_, err := r.pool.Exec(ctx, query, id)
	return err
}

// GetReportAnalysisByPatientID retrieves the stored analysis for a patient.
func (r *Repository) GetReportAnalysisByPatientID(ctx context.Context, patientID string) (*models.ReportAnalysis, error) {
	query := `
		SELECT "id", "patientId", "lastAnalyzedAt", "reportIds", "analysis", "version", "createdAt", "updatedAt"
		FROM "ReportAnalysis"
		WHERE "patientId" = $1;
	`
	var ra models.ReportAnalysis
	err := r.pool.QueryRow(ctx, query, patientID).Scan(
		&ra.ID, &ra.PatientID, &ra.LastAnalyzedAt, &ra.ReportIDs, &ra.Analysis,
		&ra.Version, &ra.CreatedAt, &ra.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying report analysis: %w", err)
	}
	return &ra, nil
}

// PatientDashboardData matches the return contract of getPatientDashboardData.
type PatientDashboardData struct {
	Name            string  `json:"name"`
	PatientID       string  `json:"patientId"`
	ProfileImage    string  `json:"profileImage"`
	Location        string  `json:"location"`
	Phone           string  `json:"phone"`
	NextAppointment *string `json:"nextAppointment"`
	NextMedicine    *string `json:"nextMedicine"`
	UrgentAlert     *string `json:"urgentAlert"`
}

// GetPatientDashboard aggregates clinical summary, latest treatment plan, and risk alerts for a patient.
func (r *Repository) GetPatientDashboard(ctx context.Context, patientID, actorID string) (*PatientDashboardData, error) {
	// 1. Fetch patient
	patient, err := r.GetPatientByID(ctx, patientID, actorID)
	if err != nil {
		return nil, err
	}

	// 2. Fetch latest treatment plan followUpDate
	var followUpDate *time.Time
	tpQuery := `
		SELECT tp."followUpDate"
		FROM "TreatmentPlan" tp
		JOIN "PatientHistory" ph ON tp."patientHistoryId" = ph."id"
		WHERE ph."patientId" = $1
		ORDER BY tp."createdAt" DESC
		LIMIT 1;
	`
	err = r.pool.QueryRow(ctx, tpQuery, patientID).Scan(&followUpDate)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return nil, fmt.Errorf("querying latest treatment plan: %w", err)
	}

	// 3. Fetch latest high risk alert
	var alertBucket *string
	alertQuery := `
		SELECT "bucket"
		FROM "RiskAssessment"
		WHERE "name" = $1 AND "bucket" IN ('HIGH', 'URGENT', 'DANGEROUS')
		ORDER BY "createdAt" DESC
		LIMIT 1;
	`
	err = r.pool.QueryRow(ctx, alertQuery, patient.Name).Scan(&alertBucket)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return nil, fmt.Errorf("querying risk assessment alert: %w", err)
	}

	// 4. Derive location from address JSON
	location := "Not set"
	if len(patient.Address) > 0 {
		var addr struct {
			City  string `json:"city"`
			State string `json:"state"`
		}
		if err := json.Unmarshal(patient.Address, &addr); err == nil {
			if addr.City != "" && addr.State != "" {
				location = fmt.Sprintf("%s, %s", addr.City, addr.State)
			} else if addr.City != "" {
				location = addr.City
			}
		}
	}

	// 5. Derive nextMedicine
	var nextMedicine *string
	var nextAppointment *string
	if followUpDate != nil {
		med := "Morning Dosage (9:00 AM)"
		nextMedicine = &med
		appStr := followUpDate.UTC().Format("2006-01-02T15:04:05.999Z")
		nextAppointment = &appStr
	}

	phone := "No phone linked"
	if patient.PhoneNumber != nil && *patient.PhoneNumber != "" {
		phone = *patient.PhoneNumber
	} else if patient.Phone != nil && *patient.Phone != "" {
		phone = *patient.Phone
	}

	pID := "HCS-12345678"
	if patient.PatientID != nil && *patient.PatientID != "" {
		pID = *patient.PatientID
	}

	profileImage := fmt.Sprintf("https://api.dicebear.com/7.x/avataaars/svg?seed=%s", patient.Name)
	if patient.ProfileImageURL != nil && *patient.ProfileImageURL != "" {
		profileImage = *patient.ProfileImageURL
	}

	data := &PatientDashboardData{
		Name:            patient.Name,
		PatientID:       pID,
		ProfileImage:    profileImage,
		Location:        location,
		Phone:           phone,
		NextAppointment: nextAppointment,
		NextMedicine:    nextMedicine,
		UrgentAlert:     alertBucket,
	}

	r.LogAudit("DASHBOARD_READ", "Patient", patientID, actorID, nil)
	return data, nil
}

// UpdatePatientAvatar updates a patient's profileImageUrl attribute.
func (r *Repository) UpdatePatientAvatar(ctx context.Context, patientID string, avatarURL string, actorID string) error {
	query := `
		UPDATE "Patient"
		SET "profileImageUrl" = $1, "updatedAt" = NOW()
		WHERE "id" = $2;
	`
	tag, err := r.pool.Exec(ctx, query, avatarURL, patientID)
	if err != nil {
		return fmt.Errorf("updating patient avatar: %w", err)
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}

	r.LogAudit("UPDATE_AVATAR", "Patient", patientID, actorID, map[string]any{"avatarUrl": avatarURL})
	return nil
}
