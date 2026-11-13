package repository

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"healcancer/backend/internal/models"
)

// CreatePatientHistory inserts a clinical history submission record.
func (r *Repository) CreatePatientHistory(ctx context.Context, h *models.PatientHistory, actorID string) (*models.PatientHistory, error) {
	if h.ID == "" {
		h.ID = uuid.New().String()
	}
	now := time.Now()
	h.CreatedAt = now
	h.UpdatedAt = now

	query := `
		INSERT INTO "PatientHistory" (
			"id", "patientId", "submissionType", "isAlreadyDiagnosed", "cancerStage", 
			"prescriptionFiles", "cloudinaryUrls", "consultationRequested", "patientName", 
			"age", "gender", "weight", "knownDiseases", "additionalNotes", 
			"prescriptionImageUrl", "ocrRawExtractedText", "status", "createdAt", "updatedAt"
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19
		)
		RETURNING "id", "createdAt", "updatedAt";
	`

	err := r.pool.QueryRow(ctx, query,
		h.ID, h.PatientID, h.SubmissionType, h.IsAlreadyDiagnosed, h.CancerStage,
		h.PrescriptionFiles, h.CloudinaryURLs, h.ConsultationRequested, h.PatientName,
		h.Age, h.Gender, h.Weight, h.KnownDiseases, h.AdditionalNotes,
		h.PrescriptionImageURL, h.OCRRawExtractedText, h.Status, h.CreatedAt, h.UpdatedAt,
	).Scan(&h.ID, &h.CreatedAt, &h.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("inserting patient history: %w", err)
	}

	r.LogAudit("CREATE", "PatientHistory", h.ID, actorID, map[string]any{"patientId": h.PatientID})
	return h, nil
}

// CreatePatientHistoryWithDetails inserts a patient history and optional structured clinical details atomically within a single transaction.
func (r *Repository) CreatePatientHistoryWithDetails(ctx context.Context, h *models.PatientHistory, d *models.PatientHistoryDetails, actorID string) (*models.PatientHistory, error) {
	if h.ID == "" {
		h.ID = uuid.New().String()
	}
	now := time.Now()
	h.CreatedAt = now
	h.UpdatedAt = now

	err := r.WithTx(ctx, func(tx pgx.Tx) error {
		queryHistory := `
			INSERT INTO "PatientHistory" (
				"id", "patientId", "submissionType", "isAlreadyDiagnosed", "cancerStage", 
				"prescriptionFiles", "cloudinaryUrls", "consultationRequested", "patientName", 
				"age", "gender", "weight", "knownDiseases", "additionalNotes", 
				"prescriptionImageUrl", "ocrRawExtractedText", "status", "createdAt", "updatedAt"
			) VALUES (
				$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19
			)
			RETURNING "id", "createdAt", "updatedAt";
		`
		err := tx.QueryRow(ctx, queryHistory,
			h.ID, h.PatientID, h.SubmissionType, h.IsAlreadyDiagnosed, h.CancerStage,
			h.PrescriptionFiles, h.CloudinaryURLs, h.ConsultationRequested, h.PatientName,
			h.Age, h.Gender, h.Weight, h.KnownDiseases, h.AdditionalNotes,
			h.PrescriptionImageURL, h.OCRRawExtractedText, h.Status, h.CreatedAt, h.UpdatedAt,
		).Scan(&h.ID, &h.CreatedAt, &h.UpdatedAt)
		if err != nil {
			return fmt.Errorf("inserting patient history in tx: %w", err)
		}

		if d != nil {
			if d.ID == "" {
				d.ID = uuid.New().String()
			}
			d.HistoryID = h.ID
			d.CreatedAt = now
			d.UpdatedAt = now

			queryDetails := `
				INSERT INTO "PatientHistoryDetails" (
					"id", "historyId", "drugExtracts", "diagnosticProcedures", "surgicalRadiation", "summary", "createdAt", "updatedAt"
				) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
				ON CONFLICT ("historyId") DO UPDATE SET
					"drugExtracts" = EXCLUDED."drugExtracts",
					"diagnosticProcedures" = EXCLUDED."diagnosticProcedures",
					"surgicalRadiation" = EXCLUDED."surgicalRadiation",
					"summary" = EXCLUDED."summary",
					"updatedAt" = NOW();
			`
			_, err = tx.Exec(ctx, queryDetails,
				d.ID, d.HistoryID, d.DrugExtracts, d.DiagnosticProcedures, d.SurgicalRadiation, d.Summary, d.CreatedAt, d.UpdatedAt,
			)
			if err != nil {
				return fmt.Errorf("inserting patient history details in tx: %w", err)
			}
		}
		return nil
	})

	if err != nil {
		return nil, err
	}

	r.LogAudit("CREATE", "PatientHistory", h.ID, actorID, map[string]any{"patientId": h.PatientID})
	return h, nil
}

// GetPatientHistoryByPatientID retrieves the clinical history for a patient.
func (r *Repository) GetPatientHistoryByPatientID(ctx context.Context, patientID string, actorID string) (*models.PatientHistory, error) {
	query := `
		SELECT "id", "patientId", "submissionType", "isAlreadyDiagnosed", "cancerStage", 
		       "prescriptionFiles", "cloudinaryUrls", "consultationRequested", "patientName", 
		       "age", "gender", "weight", "knownDiseases", "additionalNotes", 
		       "prescriptionImageUrl", "ocrRawExtractedText", "status", "createdAt", "updatedAt"
		FROM "PatientHistory"
		WHERE "patientId" = $1;
	`

	var h models.PatientHistory
	err := r.pool.QueryRow(ctx, query, patientID).Scan(
		&h.ID, &h.PatientID, &h.SubmissionType, &h.IsAlreadyDiagnosed, &h.CancerStage,
		&h.PrescriptionFiles, &h.CloudinaryURLs, &h.ConsultationRequested, &h.PatientName,
		&h.Age, &h.Gender, &h.Weight, &h.KnownDiseases, &h.AdditionalNotes,
		&h.PrescriptionImageURL, &h.OCRRawExtractedText, &h.Status, &h.CreatedAt, &h.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying patient history: %w", err)
	}

	r.LogAudit("READ", "PatientHistory", h.ID, actorID, nil)
	return &h, nil
}

// CreateTreatmentPlan records an oncologist's clinical prescription regimen.
func (r *Repository) CreateTreatmentPlan(ctx context.Context, tp *models.TreatmentPlan, actorID string) (*models.TreatmentPlan, error) {
	if tp.ID == "" {
		tp.ID = uuid.New().String()
	}
	now := time.Now()
	tp.CreatedAt = now
	tp.UpdatedAt = now

	query := `
		INSERT INTO "TreatmentPlan" (
			"id", "doctorId", "patientHistoryId", "diagnosis", "medications", 
			"notes", "followUpDate", "createdAt", "updatedAt"
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING "id", "createdAt", "updatedAt";
	`

	err := r.pool.QueryRow(ctx, query,
		tp.ID, tp.DoctorID, tp.PatientHistoryID, tp.Diagnosis, tp.Medications,
		tp.Notes, tp.FollowUpDate, tp.CreatedAt, tp.UpdatedAt,
	).Scan(&tp.ID, &tp.CreatedAt, &tp.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("inserting treatment plan: %w", err)
	}

	r.LogAudit("CREATE", "TreatmentPlan", tp.ID, actorID, map[string]any{"patientHistoryId": tp.PatientHistoryID})
	return tp, nil
}

// CreateTreatmentPlanWithHistoryStatus records an oncologist's treatment plan and updates patient history status atomically.
// It verifies that patientHistoryId exists and matches expectedPatientID before inserting.
func (r *Repository) CreateTreatmentPlanWithHistoryStatus(ctx context.Context, tp *models.TreatmentPlan, expectedPatientID, newStatus, actorID string) (*models.TreatmentPlan, error) {
	if tp.ID == "" {
		tp.ID = uuid.New().String()
	}
	now := time.Now()
	tp.CreatedAt = now
	tp.UpdatedAt = now

	err := r.WithTx(ctx, func(tx pgx.Tx) error {
		// 1. Verify patient history exists and belongs to expectedPatientID
		var actualPatientID string
		queryCheck := `SELECT "patientId" FROM "PatientHistory" WHERE "id" = $1;`
		err := tx.QueryRow(ctx, queryCheck, tp.PatientHistoryID).Scan(&actualPatientID)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrNotFound
			}
			return fmt.Errorf("checking patient history: %w", err)
		}
		if expectedPatientID != "" && actualPatientID != expectedPatientID {
			return ErrPatientMismatch
		}

		queryTP := `
			INSERT INTO "TreatmentPlan" (
				"id", "doctorId", "patientHistoryId", "diagnosis", "medications", 
				"notes", "followUpDate", "createdAt", "updatedAt"
			) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
			RETURNING "id", "createdAt", "updatedAt";
		`
		err = tx.QueryRow(ctx, queryTP,
			tp.ID, tp.DoctorID, tp.PatientHistoryID, tp.Diagnosis, tp.Medications,
			tp.Notes, tp.FollowUpDate, tp.CreatedAt, tp.UpdatedAt,
		).Scan(&tp.ID, &tp.CreatedAt, &tp.UpdatedAt)
		if err != nil {
			return fmt.Errorf("inserting treatment plan in tx: %w", err)
		}

		queryHistory := `
			UPDATE "PatientHistory"
			SET "status" = $1::"HistoryStatus", "updatedAt" = $2
			WHERE "id" = $3;
		`
		tag, err := tx.Exec(ctx, queryHistory, newStatus, now, tp.PatientHistoryID)
		if err != nil {
			return fmt.Errorf("updating patient history status in tx: %w", err)
		}
		if tag.RowsAffected() == 0 {
			return ErrNotFound
		}
		return nil
	})

	if err != nil {
		return nil, err
	}

	r.LogAudit("CREATE", "TreatmentPlan", tp.ID, actorID, map[string]any{
		"patientHistoryId": tp.PatientHistoryID,
		"patientId":        expectedPatientID,
		"newStatus":        newStatus,
	})
	return tp, nil
}

// CreateRiskAssessment records a cancer screening questionnaire submission.
func (r *Repository) CreateRiskAssessment(ctx context.Context, ra *models.RiskAssessment) (*models.RiskAssessment, error) {
	if ra.ID == "" {
		ra.ID = uuid.New().String()
	}
	now := time.Now()
	ra.CreatedAt = now
	ra.UpdatedAt = now

	query := `
		INSERT INTO "RiskAssessment" (
			"id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds", 
			"bucket", "score", "reasons", "recommendedAction", "email", "country", 
			"state", "lga", "program", "status", "createdAt", "updatedAt"
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
		RETURNING "id", "createdAt", "updatedAt";
	`

	err := r.pool.QueryRow(ctx, query,
		ra.ID, ra.Name, ra.Age, ra.Phone, ra.Gender, ra.Answers, ra.TriggerQuestionIDs,
		ra.Bucket, ra.Score, ra.Reasons, ra.RecommendedAction, ra.Email, ra.Country,
		ra.State, ra.LGA, ra.Program, ra.Status, ra.CreatedAt, ra.UpdatedAt,
	).Scan(&ra.ID, &ra.CreatedAt, &ra.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("inserting risk assessment: %w", err)
	}

	return ra, nil
}

// GetRiskAssessmentByID retrieves a screening assessment by primary key ID.
func (r *Repository) GetRiskAssessmentByID(ctx context.Context, id string) (*models.RiskAssessment, error) {
	query := `
		SELECT "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds", 
		       "bucket", "score", "reasons", "recommendedAction", "email", "country", 
		       "state", "lga", "program", "status", "createdAt", "updatedAt"
		FROM "RiskAssessment"
		WHERE "id" = $1;
	`

	var ra models.RiskAssessment
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
		&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
		&ra.State, &ra.LGA, &ra.Program, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying risk assessment by id: %w", err)
	}

	return &ra, nil
}

// CreatePrescriptionRecord stores a generated prescription linked to risk assessment and issuing doctor.
func (r *Repository) CreatePrescriptionRecord(ctx context.Context, pr *models.PrescriptionRecord, actorID string) (*models.PrescriptionRecord, error) {
	if pr.ID == "" {
		pr.ID = uuid.New().String()
	}
	pr.CreatedAt = time.Now()

	query := `
		INSERT INTO "PrescriptionRecord" (
			"id", "riskAssessmentId", "doctorId", "pdfUrl", "audioUrl", "tests", "notes", "createdAt"
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING "id", "createdAt";
	`

	err := r.pool.QueryRow(ctx, query,
		pr.ID, pr.RiskAssessmentID, pr.DoctorID, pr.PDFURL, pr.AudioURL, pr.Tests, pr.Notes, pr.CreatedAt,
	).Scan(&pr.ID, &pr.CreatedAt)

	if err != nil {
		return nil, fmt.Errorf("inserting prescription record: %w", err)
	}

	r.LogAudit("CREATE", "PrescriptionRecord", pr.ID, actorID, map[string]any{"riskAssessmentId": pr.RiskAssessmentID})
	return pr, nil
}

// ListRiskAssessmentsSorted retrieves all screening assessments, sorted by clinical priority (HIGH/URGENT/DANGEROUS first, then MEDIUM, then LOW, then other) and secondary createdAt descending.
func (r *Repository) ListRiskAssessmentsSorted(ctx context.Context) ([]models.RiskAssessment, error) {
	query := `
		SELECT "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds", 
		       "bucket", "score", "reasons", "recommendedAction", "email", "country", 
		       "state", "lga", "program", "status", "createdAt", "updatedAt"
		FROM "RiskAssessment"
		ORDER BY 
			CASE 
				WHEN "bucket" IN ('HIGH', 'URGENT', 'DANGEROUS') THEN 1
				WHEN "bucket" = 'MEDIUM' THEN 2
				WHEN "bucket" = 'LOW' THEN 3
				ELSE 5
			END ASC,
			"createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("listing risk assessments: %w", err)
	}
	defer rows.Close()

	var assessments []models.RiskAssessment
	for rows.Next() {
		var ra models.RiskAssessment
		if err := rows.Scan(
			&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
			&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
			&ra.State, &ra.LGA, &ra.Program, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning risk assessment: %w", err)
		}
		assessments = append(assessments, ra)
	}
	if assessments == nil {
		assessments = []models.RiskAssessment{}
	}
	return assessments, nil
}

// UpdateRiskAssessmentStatus updates the workflow status of a risk screening assessment (e.g., 0: pending, 1: contacted, 2: escalated).
func (r *Repository) UpdateRiskAssessmentStatus(ctx context.Context, id string, status int, actorID string) (*models.RiskAssessment, error) {
	query := `
		UPDATE "RiskAssessment"
		SET "status" = $1, "updatedAt" = NOW()
		WHERE "id" = $2
		RETURNING "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds", 
		          "bucket", "score", "reasons", "recommendedAction", "email", "country", 
		          "state", "lga", "program", "status", "createdAt", "updatedAt";
	`
	var ra models.RiskAssessment
	err := r.pool.QueryRow(ctx, query, status, id).Scan(
		&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
		&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
		&ra.State, &ra.LGA, &ra.Program, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("updating risk assessment status: %w", err)
	}

	r.LogAudit("UPDATE", "RiskAssessment", ra.ID, actorID, map[string]any{"newStatus": status})
	return &ra, nil
}

// UpsertPatientHistory inserts or updates a patient history record.
func (r *Repository) UpsertPatientHistory(ctx context.Context, h *models.PatientHistory, actorID string) (*models.PatientHistory, error) {
	if h.ID == "" {
		h.ID = uuid.New().String()
	}
	now := time.Now()
	h.CreatedAt = now
	h.UpdatedAt = now

	query := `
		INSERT INTO "PatientHistory" (
			"id", "patientId", "submissionType", "isAlreadyDiagnosed", "cancerStage", 
			"prescriptionFiles", "cloudinaryUrls", "consultationRequested", "patientName", 
			"age", "gender", "weight", "knownDiseases", "additionalNotes", 
			"prescriptionImageUrl", "ocrRawExtractedText", "status", "createdAt", "updatedAt"
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19
		)
		ON CONFLICT ("patientId") DO UPDATE SET
			"submissionType" = EXCLUDED."submissionType",
			"isAlreadyDiagnosed" = COALESCE(EXCLUDED."isAlreadyDiagnosed", "PatientHistory"."isAlreadyDiagnosed"),
			"cancerStage" = COALESCE(EXCLUDED."cancerStage", "PatientHistory"."cancerStage"),
			"prescriptionFiles" = COALESCE(EXCLUDED."prescriptionFiles", "PatientHistory"."prescriptionFiles"),
			"cloudinaryUrls" = COALESCE(EXCLUDED."cloudinaryUrls", "PatientHistory"."cloudinaryUrls"),
			"consultationRequested" = COALESCE(EXCLUDED."consultationRequested", "PatientHistory"."consultationRequested"),
			"patientName" = EXCLUDED."patientName",
			"age" = EXCLUDED."age",
			"gender" = EXCLUDED."gender",
			"weight" = COALESCE(EXCLUDED."weight", "PatientHistory"."weight"),
			"knownDiseases" = COALESCE(EXCLUDED."knownDiseases", "PatientHistory"."knownDiseases"),
			"additionalNotes" = COALESCE(EXCLUDED."additionalNotes", "PatientHistory"."additionalNotes"),
			"prescriptionImageUrl" = COALESCE(EXCLUDED."prescriptionImageUrl", "PatientHistory"."prescriptionImageUrl"),
			"ocrRawExtractedText" = COALESCE(EXCLUDED."ocrRawExtractedText", "PatientHistory"."ocrRawExtractedText"),
			"status" = EXCLUDED."status",
			"updatedAt" = NOW()
		RETURNING "id", "createdAt", "updatedAt";
	`

	err := r.pool.QueryRow(ctx, query,
		h.ID, h.PatientID, h.SubmissionType, h.IsAlreadyDiagnosed, h.CancerStage,
		h.PrescriptionFiles, h.CloudinaryURLs, h.ConsultationRequested, h.PatientName,
		h.Age, h.Gender, h.Weight, h.KnownDiseases, h.AdditionalNotes,
		h.PrescriptionImageURL, h.OCRRawExtractedText, h.Status, h.CreatedAt, h.UpdatedAt,
	).Scan(&h.ID, &h.CreatedAt, &h.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("upserting patient history: %w", err)
	}

	r.LogAudit("UPSERT", "PatientHistory", h.ID, actorID, map[string]any{"patientId": h.PatientID, "type": h.SubmissionType})
	return h, nil
}

// CreatePatientHistoryDetails stores extracted drug/diagnostic summaries linked to a history record.
func (r *Repository) CreatePatientHistoryDetails(ctx context.Context, d *models.PatientHistoryDetails) (*models.PatientHistoryDetails, error) {
	if d.ID == "" {
		d.ID = uuid.New().String()
	}
	now := time.Now()
	d.CreatedAt = now
	d.UpdatedAt = now

	query := `
		INSERT INTO "PatientHistoryDetails" (
			"id", "historyId", "drugExtracts", "diagnosticProcedures", "surgicalRadiation", "summary", "createdAt", "updatedAt"
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		ON CONFLICT ("historyId") DO UPDATE SET
			"drugExtracts" = EXCLUDED."drugExtracts",
			"diagnosticProcedures" = EXCLUDED."diagnosticProcedures",
			"surgicalRadiation" = EXCLUDED."surgicalRadiation",
			"summary" = EXCLUDED."summary",
			"updatedAt" = NOW()
		RETURNING "id", "createdAt", "updatedAt";
	`

	err := r.pool.QueryRow(ctx, query,
		d.ID, d.HistoryID, d.DrugExtracts, d.DiagnosticProcedures, d.SurgicalRadiation, d.Summary, d.CreatedAt, d.UpdatedAt,
	).Scan(&d.ID, &d.CreatedAt, &d.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("saving patient history details: %w", err)
	}

	return d, nil
}

// ListPatientHistories returns all history submissions for a patient ordered by createdAt descending.
func (r *Repository) ListPatientHistories(ctx context.Context, patientID string) ([]models.PatientHistory, error) {
	query := `
		SELECT "id", "patientId", "submissionType", "isAlreadyDiagnosed", "cancerStage", 
		       "prescriptionFiles", "cloudinaryUrls", "consultationRequested", "patientName", 
		       "age", "gender", "weight", "knownDiseases", "additionalNotes", 
		       "prescriptionImageUrl", "ocrRawExtractedText", "status", "createdAt", "updatedAt"
		FROM "PatientHistory"
		WHERE "patientId" = $1
		ORDER BY "createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query, patientID)
	if err != nil {
		return nil, fmt.Errorf("listing patient histories: %w", err)
	}
	defer rows.Close()

	var histories []models.PatientHistory
	for rows.Next() {
		var h models.PatientHistory
		if err := rows.Scan(
			&h.ID, &h.PatientID, &h.SubmissionType, &h.IsAlreadyDiagnosed, &h.CancerStage,
			&h.PrescriptionFiles, &h.CloudinaryURLs, &h.ConsultationRequested, &h.PatientName,
			&h.Age, &h.Gender, &h.Weight, &h.KnownDiseases, &h.AdditionalNotes,
			&h.PrescriptionImageURL, &h.OCRRawExtractedText, &h.Status, &h.CreatedAt, &h.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning patient history: %w", err)
		}
		histories = append(histories, h)
	}
	if histories == nil {
		histories = []models.PatientHistory{}
	}
	return histories, nil
}

// ListRiskAssessmentsByEmail retrieves all screening assessments matching a patient's email.
func (r *Repository) ListRiskAssessmentsByEmail(ctx context.Context, email string) ([]models.RiskAssessment, error) {
	query := `
		SELECT "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds", 
		       "bucket", "score", "reasons", "recommendedAction", "email", "country", 
		       "state", "lga", "program", "status", "createdAt", "updatedAt"
		FROM "RiskAssessment"
		WHERE "email" = $1
		ORDER BY "createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query, email)
	if err != nil {
		return nil, fmt.Errorf("listing risk assessments by email: %w", err)
	}
	defer rows.Close()

	var assessments []models.RiskAssessment
	for rows.Next() {
		var ra models.RiskAssessment
		if err := rows.Scan(
			&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
			&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
			&ra.State, &ra.LGA, &ra.Program, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning risk assessment: %w", err)
		}
		assessments = append(assessments, ra)
	}
	if assessments == nil {
		assessments = []models.RiskAssessment{}
	}
	return assessments, nil
}

// GetFirstRiskAssessmentByEmail retrieves the earliest risk assessment matching a patient's email.
func (r *Repository) GetFirstRiskAssessmentByEmail(ctx context.Context, email string) (*models.RiskAssessment, error) {
	query := `
		SELECT "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds", 
		       "bucket", "score", "reasons", "recommendedAction", "email", "country", 
		       "state", "lga", "program", "status", "createdAt", "updatedAt"
		FROM "RiskAssessment"
		WHERE "email" = $1
		ORDER BY "createdAt" ASC
		LIMIT 1;
	`
	var ra models.RiskAssessment
	err := r.pool.QueryRow(ctx, query, email).Scan(
		&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
		&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
		&ra.State, &ra.LGA, &ra.Program, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying first risk assessment: %w", err)
	}
	return &ra, nil
}

// ListPrescriptionRecordsByAssessmentEmail retrieves prescriptions whose associated RiskAssessment matches email.
func (r *Repository) ListPrescriptionRecordsByAssessmentEmail(ctx context.Context, email string) ([]models.PrescriptionRecord, error) {
	query := `
		SELECT pr."id", pr."riskAssessmentId", pr."doctorId", pr."pdfUrl", pr."audioUrl", pr."tests", pr."notes", pr."createdAt"
		FROM "PrescriptionRecord" pr
		JOIN "RiskAssessment" ra ON pr."riskAssessmentId" = ra."id"
		WHERE ra."email" = $1
		ORDER BY pr."createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query, email)
	if err != nil {
		return nil, fmt.Errorf("listing prescriptions by email: %w", err)
	}
	defer rows.Close()

	var records []models.PrescriptionRecord
	for rows.Next() {
		var pr models.PrescriptionRecord
		if err := rows.Scan(
			&pr.ID, &pr.RiskAssessmentID, &pr.DoctorID, &pr.PDFURL, &pr.AudioURL, &pr.Tests, &pr.Notes, &pr.CreatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning prescription record: %w", err)
		}
		records = append(records, pr)
	}
	if records == nil {
		records = []models.PrescriptionRecord{}
	}
	return records, nil
}

// ListReportAnalysesByPatientID retrieves all report analyses for a patient ordered by createdAt descending.
func (r *Repository) ListReportAnalysesByPatientID(ctx context.Context, patientID string) ([]models.ReportAnalysis, error) {
	query := `
		SELECT "id", "patientId", "lastAnalyzedAt", "reportIds", "analysis", "version", "createdAt", "updatedAt"
		FROM "ReportAnalysis"
		WHERE "patientId" = $1
		ORDER BY "createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query, patientID)
	if err != nil {
		return nil, fmt.Errorf("listing report analyses: %w", err)
	}
	defer rows.Close()

	var analyses []models.ReportAnalysis
	for rows.Next() {
		var ra models.ReportAnalysis
		if err := rows.Scan(
			&ra.ID, &ra.PatientID, &ra.LastAnalyzedAt, &ra.ReportIDs, &ra.Analysis,
			&ra.Version, &ra.CreatedAt, &ra.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning report analysis: %w", err)
		}
		analyses = append(analyses, ra)
	}
	if analyses == nil {
		analyses = []models.ReportAnalysis{}
	}
	return analyses, nil
}

// GetPatientHistoryByID retrieves a single patient history record by primary key ID.
func (r *Repository) GetPatientHistoryByID(ctx context.Context, id string) (*models.PatientHistory, error) {
	query := `
		SELECT "id", "patientId", "submissionType", "isAlreadyDiagnosed", "cancerStage", 
		       "prescriptionFiles", "cloudinaryUrls", "consultationRequested", "patientName", 
		       "age", "gender", "weight", "knownDiseases", "additionalNotes", 
		       "prescriptionImageUrl", "ocrRawExtractedText", "status", "createdAt", "updatedAt"
		FROM "PatientHistory"
		WHERE "id" = $1;
	`
	var h models.PatientHistory
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&h.ID, &h.PatientID, &h.SubmissionType, &h.IsAlreadyDiagnosed, &h.CancerStage,
		&h.PrescriptionFiles, &h.CloudinaryURLs, &h.ConsultationRequested, &h.PatientName,
		&h.Age, &h.Gender, &h.Weight, &h.KnownDiseases, &h.AdditionalNotes,
		&h.PrescriptionImageURL, &h.OCRRawExtractedText, &h.Status, &h.CreatedAt, &h.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying patient history by id: %w", err)
	}
	return &h, nil
}

// GetPatientHistoryDetailsByHistoryID retrieves the structured details linked to a history record.
func (r *Repository) GetPatientHistoryDetailsByHistoryID(ctx context.Context, historyID string) (*models.PatientHistoryDetails, error) {
	query := `
		SELECT "id", "historyId", "drugExtracts", "diagnosticProcedures", "surgicalRadiation", "summary", "createdAt", "updatedAt"
		FROM "PatientHistoryDetails"
		WHERE "historyId" = $1;
	`
	var d models.PatientHistoryDetails
	err := r.pool.QueryRow(ctx, query, historyID).Scan(
		&d.ID, &d.HistoryID, &d.DrugExtracts, &d.DiagnosticProcedures, &d.SurgicalRadiation, &d.Summary, &d.CreatedAt, &d.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying patient history details: %w", err)
	}
	return &d, nil
}

// DeletePatientHistoryDetailsByHistoryID deletes existing details when re-analyzing.
func (r *Repository) DeletePatientHistoryDetailsByHistoryID(ctx context.Context, historyID string) error {
	query := `DELETE FROM "PatientHistoryDetails" WHERE "historyId" = $1;`
	_, err := r.pool.Exec(ctx, query, historyID)
	if err != nil {
		return fmt.Errorf("deleting patient history details: %w", err)
	}
	return nil
}

// ListTreatmentPlansByPatientHistoryID queries all clinical plans associated with a history entry.
func (r *Repository) ListTreatmentPlansByPatientHistoryID(ctx context.Context, historyID, actorID string) ([]models.TreatmentPlan, error) {
	query := `
		SELECT "id", "doctorId", "patientHistoryId", "diagnosis", "medications", 
		       "notes", "followUpDate", "createdAt", "updatedAt"
		FROM "TreatmentPlan"
		WHERE "patientHistoryId" = $1
		ORDER BY "createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query, historyID)
	if err != nil {
		return nil, fmt.Errorf("querying treatment plans: %w", err)
	}
	defer rows.Close()

	var plans []models.TreatmentPlan
	for rows.Next() {
		var tp models.TreatmentPlan
		if err := rows.Scan(
			&tp.ID, &tp.DoctorID, &tp.PatientHistoryID, &tp.Diagnosis, &tp.Medications,
			&tp.Notes, &tp.FollowUpDate, &tp.CreatedAt, &tp.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning treatment plan: %w", err)
		}
		plans = append(plans, tp)
	}
	if plans == nil {
		plans = []models.TreatmentPlan{}
	}
	return plans, nil
}

// GetPatientComprehensiveContext builds the patient history context map for AI report analysis.
func (r *Repository) GetPatientComprehensiveContext(ctx context.Context, patientID, email string) (map[string]any, error) {
	patient, err := r.GetPatientByID(ctx, patientID, "system")
	if err != nil {
		return nil, err
	}

	// Fetch latest risk assessment for this patient's email if available
	var assessment *models.RiskAssessment
	assessments, aErr := r.ListRiskAssessmentsByEmail(ctx, email)
	if aErr == nil && len(assessments) > 0 {
		assessment = &assessments[0]
	}

	ageVal := 0
	if assessment != nil {
		ageVal = assessment.Age
	}

	genderVal := ""
	if patient.Gender != nil {
		genderVal = *patient.Gender
	} else if assessment != nil {
		genderVal = assessment.Gender
	}

	patientInfo := map[string]any{
		"name":   patient.Name,
		"gender": genderVal,
	}
	if ageVal > 0 {
		patientInfo["age"] = ageVal
	}

	var initialAssessment map[string]any
	if assessment != nil {
		initialAssessment = map[string]any{
			"bucket":  assessment.Bucket,
			"reasons": assessment.Reasons,
			"score":   assessment.Score,
		}
	}

	// Fetch all histories for patient
	histories, hErr := r.ListPatientHistories(ctx, patientID)
	if hErr != nil {
		return nil, hErr
	}

	var medicalHistory []map[string]any
	for _, h := range histories {
		item := map[string]any{
			"date": h.CreatedAt.Format(time.RFC3339),
			"type": h.SubmissionType,
		}
		if h.OCRRawExtractedText != nil {
			item["extractedText"] = *h.OCRRawExtractedText
		}

		// Fetch linked details if any
		if d, dErr := r.GetPatientHistoryDetailsByHistoryID(ctx, h.ID); dErr == nil && d != nil && d.Summary != nil {
			item["aiSummary"] = *d.Summary
		}

		// Fetch linked treatment plans if any
		plans, pErr := r.ListTreatmentPlansByPatientHistoryID(ctx, h.ID, "system")
		if pErr == nil && len(plans) > 0 {
			var planItems []map[string]any
			for _, p := range plans {
				planItems = append(planItems, map[string]any{
					"diagnosis":   p.Diagnosis,
					"medications": p.Medications,
				})
			}
			item["plan"] = planItems
		}

		medicalHistory = append(medicalHistory, item)
	}

	if medicalHistory == nil {
		medicalHistory = []map[string]any{}
	}

	return map[string]any{
		"patientInfo":       patientInfo,
		"initialAssessment": initialAssessment,
		"medicalHistory":    medicalHistory,
	}, nil
}

// ListRecentPatientHistories retrieves recent patient history cases joined with custom patient identifiers.
func (r *Repository) ListRecentPatientHistories(ctx context.Context, limit int, actorID string) ([]models.PatientHistoryWithPatient, error) {
	if limit <= 0 {
		limit = 10
	}
	query := `
		SELECT 
			h."id", h."patientId", h."submissionType", h."isAlreadyDiagnosed", h."cancerStage", 
			h."prescriptionFiles", h."cloudinaryUrls", h."consultationRequested", h."patientName", 
			h."age", h."gender", h."weight", h."knownDiseases", h."additionalNotes", 
			h."prescriptionImageUrl", h."ocrRawExtractedText", h."status", h."createdAt", h."updatedAt",
			p."patientId" AS "patientCustomId"
		FROM "PatientHistory" h
		LEFT JOIN "Patient" p ON h."patientId" = p."id"
		ORDER BY h."createdAt" DESC
		LIMIT $1;
	`
	rows, err := r.pool.Query(ctx, query, limit)
	if err != nil {
		return nil, fmt.Errorf("querying recent patient histories: %w", err)
	}
	defer rows.Close()

	var results []models.PatientHistoryWithPatient
	for rows.Next() {
		var item models.PatientHistoryWithPatient
		var customPatientID *string
		if err := rows.Scan(
			&item.ID, &item.PatientID, &item.SubmissionType, &item.IsAlreadyDiagnosed, &item.CancerStage,
			&item.PrescriptionFiles, &item.CloudinaryURLs, &item.ConsultationRequested, &item.PatientName,
			&item.Age, &item.Gender, &item.Weight, &item.KnownDiseases, &item.AdditionalNotes,
			&item.PrescriptionImageURL, &item.OCRRawExtractedText, &item.Status, &item.CreatedAt, &item.UpdatedAt,
			&customPatientID,
		); err != nil {
			return nil, fmt.Errorf("scanning patient history with patient: %w", err)
		}
		if customPatientID != nil {
			item.Patient = &models.PatientSummary{PatientID: customPatientID}
		}
		results = append(results, item)
	}

	if results == nil {
		results = []models.PatientHistoryWithPatient{}
	}
	r.LogAudit("LIST", "PatientHistory", "recent", actorID, map[string]any{"count": len(results)})
	return results, nil
}

// ListRiskAssessmentsByStatuses retrieves screening questionnaires filtered by status codes.
func (r *Repository) ListRiskAssessmentsByStatuses(ctx context.Context, statuses []int) ([]models.RiskAssessment, error) {
	query := `
		SELECT "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds",
		       "bucket", "score", "reasons", "recommendedAction", "email", "country",
		       "state", "lga", "program", "status", "createdAt", "updatedAt"
		FROM "RiskAssessment"
		WHERE "status" = ANY($1)
		ORDER BY "createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query, statuses)
	if err != nil {
		return nil, fmt.Errorf("querying risk assessments by statuses: %w", err)
	}
	defer rows.Close()

	var results []models.RiskAssessment
	for rows.Next() {
		var ra models.RiskAssessment
		if err := rows.Scan(
			&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
			&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
			&ra.State, &ra.LGA, &ra.Program, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning risk assessment: %w", err)
		}
		results = append(results, ra)
	}

	if results == nil {
		results = []models.RiskAssessment{}
	}
	return results, nil
}

// GetPatientHistoryWithPatientByID retrieves a single history case with linked patient metadata.
func (r *Repository) GetPatientHistoryWithPatientByID(ctx context.Context, id, actorID string) (*models.PatientHistoryWithPatient, error) {
	query := `
		SELECT 
			h."id", h."patientId", h."submissionType", h."isAlreadyDiagnosed", h."cancerStage", 
			h."prescriptionFiles", h."cloudinaryUrls", h."consultationRequested", h."patientName", 
			h."age", h."gender", h."weight", h."knownDiseases", h."additionalNotes", 
			h."prescriptionImageUrl", h."ocrRawExtractedText", h."status", h."createdAt", h."updatedAt",
			p."patientId" AS "patientCustomId"
		FROM "PatientHistory" h
		LEFT JOIN "Patient" p ON h."patientId" = p."id"
		WHERE h."id" = $1;
	`
	var item models.PatientHistoryWithPatient
	var customPatientID *string
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&item.ID, &item.PatientID, &item.SubmissionType, &item.IsAlreadyDiagnosed, &item.CancerStage,
		&item.PrescriptionFiles, &item.CloudinaryURLs, &item.ConsultationRequested, &item.PatientName,
		&item.Age, &item.Gender, &item.Weight, &item.KnownDiseases, &item.AdditionalNotes,
		&item.PrescriptionImageURL, &item.OCRRawExtractedText, &item.Status, &item.CreatedAt, &item.UpdatedAt,
		&customPatientID,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying patient history with patient by id: %w", err)
	}

	if customPatientID != nil {
		item.Patient = &models.PatientSummary{PatientID: customPatientID}
	}
	r.LogAudit("READ", "PatientHistory", id, actorID, map[string]any{"patientId": item.PatientID})
	return &item, nil
}

