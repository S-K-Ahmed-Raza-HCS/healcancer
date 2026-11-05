package repository

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"healcancer/backend/internal/models"
)

// ListRegionalPartners retrieves verified hospitals and societies with filtering.
func (r *Repository) ListRegionalPartners(ctx context.Context, country string, partnerType string, isActiveOnly bool) ([]models.RegionalPartner, error) {
	var whereClauses []string
	var args []any
	argIdx := 1

	if country != "" && !strings.EqualFold(country, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`LOWER("country") = LOWER($%d)`, argIdx))
		args = append(args, country)
		argIdx++
	}

	if partnerType != "" && !strings.EqualFold(partnerType, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`UPPER("type") = UPPER($%d)`, argIdx))
		args = append(args, partnerType)
		argIdx++
	}

	if isActiveOnly {
		whereClauses = append(whereClauses, fmt.Sprintf(`"isActive" = $%d`, argIdx))
		args = append(args, true)
		argIdx++
	}

	whereSQL := ""
	if len(whereClauses) > 0 {
		whereSQL = "WHERE " + strings.Join(whereClauses, " AND ")
	}

	query := fmt.Sprintf(`
		SELECT "id", "name", "type", "country", "city", "state", "address",
		       "phone", "whatsapp", "email", "website", "services", "description",
		       "operatingHours", "isVerified", "isActive", "createdBy", "createdAt", "updatedAt"
		FROM "RegionalPartner"
		%s
		ORDER BY "isVerified" DESC, "createdAt" ASC;
	`, whereSQL)

	rows, err := r.pool.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("querying regional partners: %w", err)
	}
	defer rows.Close()

	var partners []models.RegionalPartner
	for rows.Next() {
		var p models.RegionalPartner
		err := rows.Scan(
			&p.ID, &p.Name, &p.Type, &p.Country, &p.City, &p.State, &p.Address,
			&p.Phone, &p.WhatsApp, &p.Email, &p.Website, &p.Services, &p.Description,
			&p.OperatingHours, &p.IsVerified, &p.IsActive, &p.CreatedBy, &p.CreatedAt, &p.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("scanning regional partner: %w", err)
		}
		partners = append(partners, p)
	}

	if partners == nil {
		partners = []models.RegionalPartner{}
	}

	return partners, nil
}

// GetRegionalPartnerByID finds a partner facility by primary key.
func (r *Repository) GetRegionalPartnerByID(ctx context.Context, id string) (*models.RegionalPartner, error) {
	query := `
		SELECT "id", "name", "type", "country", "city", "state", "address",
		       "phone", "whatsapp", "email", "website", "services", "description",
		       "operatingHours", "isVerified", "isActive", "createdBy", "createdAt", "updatedAt"
		FROM "RegionalPartner"
		WHERE "id" = $1;
	`
	var p models.RegionalPartner
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&p.ID, &p.Name, &p.Type, &p.Country, &p.City, &p.State, &p.Address,
		&p.Phone, &p.WhatsApp, &p.Email, &p.Website, &p.Services, &p.Description,
		&p.OperatingHours, &p.IsVerified, &p.IsActive, &p.CreatedBy, &p.CreatedAt, &p.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("getting regional partner by ID: %w", err)
	}
	return &p, nil
}

// CreateRegionalPartner inserts a new hospital or society.
func (r *Repository) CreateRegionalPartner(ctx context.Context, p *models.RegionalPartner) error {
	query := `
		INSERT INTO "RegionalPartner" (
			"id", "name", "type", "country", "city", "state", "address",
			"phone", "whatsapp", "email", "website", "services", "description",
			"operatingHours", "isVerified", "isActive", "createdBy", "createdAt", "updatedAt"
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7,
			$8, $9, $10, $11, $12, $13,
			$14, $15, $16, $17, NOW(), NOW()
		);
	`
	_, err := r.pool.Exec(ctx, query,
		p.ID, p.Name, p.Type, p.Country, p.City, p.State, p.Address,
		p.Phone, p.WhatsApp, p.Email, p.Website, p.Services, p.Description,
		p.OperatingHours, p.IsVerified, p.IsActive, p.CreatedBy,
	)
	if err != nil {
		return fmt.Errorf("inserting regional partner: %w", err)
	}
	return nil
}

// UpdateRegionalPartner modifies an existing facility record.
func (r *Repository) UpdateRegionalPartner(ctx context.Context, p *models.RegionalPartner) error {
	query := `
		UPDATE "RegionalPartner" SET
			"name" = $1,
			"type" = $2,
			"city" = $3,
			"state" = $4,
			"address" = $5,
			"phone" = $6,
			"whatsapp" = $7,
			"email" = $8,
			"website" = $9,
			"services" = $10,
			"description" = $11,
			"operatingHours" = $12,
			"isVerified" = $13,
			"isActive" = $14,
			"updatedAt" = NOW()
		WHERE "id" = $15;
	`
	res, err := r.pool.Exec(ctx, query,
		p.Name, p.Type, p.City, p.State, p.Address,
		p.Phone, p.WhatsApp, p.Email, p.Website, p.Services,
		p.Description, p.OperatingHours, p.IsVerified, p.IsActive,
		p.ID,
	)
	if err != nil {
		return fmt.Errorf("updating regional partner: %w", err)
	}
	if res.RowsAffected() == 0 {
		return errors.New("no regional partner updated")
	}
	return nil
}

// ToggleRegionalPartnerStatus sets isActive flag.
func (r *Repository) ToggleRegionalPartnerStatus(ctx context.Context, id string, isActive bool) error {
	query := `UPDATE "RegionalPartner" SET "isActive" = $1, "updatedAt" = NOW() WHERE "id" = $2;`
	_, err := r.pool.Exec(ctx, query, isActive, id)
	return err
}

// CreateConsultationInquiry logs a new contact attempt or consultation booking.
func (r *Repository) CreateConsultationInquiry(ctx context.Context, inq *models.ConsultationInquiry) error {
	query := `
		INSERT INTO "ConsultationInquiry" (
			"id", "riskAssessmentId", "partnerId", "patientName", "patientPhone",
			"patientEmail", "country", "channel", "status", "preferredDate",
			"patientNotes", "coordinatorNotes", "createdAt", "updatedAt"
		) VALUES (
			$1, $2, $3, $4, $5,
			$6, $7, $8, $9, $10,
			$11, $12, NOW(), NOW()
		);
	`
	_, err := r.pool.Exec(ctx, query,
		inq.ID, inq.RiskAssessmentID, inq.PartnerID, inq.PatientName, inq.PatientPhone,
		inq.PatientEmail, inq.Country, inq.Channel, inq.Status, inq.PreferredDate,
		inq.PatientNotes, inq.CoordinatorNotes,
	)
	if err != nil {
		return fmt.Errorf("inserting consultation inquiry: %w", err)
	}
	return nil
}

// ListConsultationInquiries retrieves inquiries with partner names for regional coordinators.
func (r *Repository) ListConsultationInquiries(ctx context.Context, country string, status *int, partnerID string, limit, offset int) ([]models.ConsultationInquiry, int, error) {
	var whereClauses []string
	var args []any
	argIdx := 1

	if country != "" && !strings.EqualFold(country, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`LOWER(i."country") = LOWER($%d)`, argIdx))
		args = append(args, country)
		argIdx++
	}

	if status != nil {
		whereClauses = append(whereClauses, fmt.Sprintf(`i."status" = $%d`, argIdx))
		args = append(args, *status)
		argIdx++
	}

	if partnerID != "" {
		whereClauses = append(whereClauses, fmt.Sprintf(`i."partnerId" = $%d`, argIdx))
		args = append(args, partnerID)
		argIdx++
	}

	whereSQL := ""
	if len(whereClauses) > 0 {
		whereSQL = "WHERE " + strings.Join(whereClauses, " AND ")
	}

	countQuery := fmt.Sprintf(`SELECT COUNT(*) FROM "ConsultationInquiry" i %s;`, whereSQL)
	var total int
	if err := r.pool.QueryRow(ctx, countQuery, args...).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("counting consultation inquiries: %w", err)
	}

	if limit <= 0 {
		limit = 50
	}

	query := fmt.Sprintf(`
		SELECT i."id", i."riskAssessmentId", i."partnerId", p."name" as "partnerName", p."type" as "partnerType",
		       i."patientName", i."patientPhone", i."patientEmail", i."country", i."channel",
		       i."status", i."preferredDate", i."patientNotes", i."coordinatorNotes",
		       i."createdAt", i."updatedAt"
		FROM "ConsultationInquiry" i
		JOIN "RegionalPartner" p ON i."partnerId" = p."id"
		%s
		ORDER BY i."createdAt" DESC
		LIMIT $%d OFFSET $%d;
	`, whereSQL, argIdx, argIdx+1)

	args = append(args, limit, offset)

	rows, err := r.pool.Query(ctx, query, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("querying consultation inquiries: %w", err)
	}
	defer rows.Close()

	var inquiries []models.ConsultationInquiry
	for rows.Next() {
		var inq models.ConsultationInquiry
		err := rows.Scan(
			&inq.ID, &inq.RiskAssessmentID, &inq.PartnerID, &inq.PartnerName, &inq.PartnerType,
			&inq.PatientName, &inq.PatientPhone, &inq.PatientEmail, &inq.Country, &inq.Channel,
			&inq.Status, &inq.PreferredDate, &inq.PatientNotes, &inq.CoordinatorNotes,
			&inq.CreatedAt, &inq.UpdatedAt,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("scanning consultation inquiry: %w", err)
		}
		inquiries = append(inquiries, inq)
	}

	if inquiries == nil {
		inquiries = []models.ConsultationInquiry{}
	}

	return inquiries, total, nil
}

// GetConsultationInquiryByID retrieves a single inquiry by ID.
func (r *Repository) GetConsultationInquiryByID(ctx context.Context, id string) (*models.ConsultationInquiry, error) {
	query := `
		SELECT i."id", i."riskAssessmentId", i."partnerId", p."name" as "partnerName", p."type" as "partnerType",
		       i."patientName", i."patientPhone", i."patientEmail", i."country", i."channel",
		       i."status", i."preferredDate", i."patientNotes", i."coordinatorNotes",
		       i."createdAt", i."updatedAt"
		FROM "ConsultationInquiry" i
		JOIN "RegionalPartner" p ON i."partnerId" = p."id"
		WHERE i."id" = $1;
	`
	var inq models.ConsultationInquiry
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&inq.ID, &inq.RiskAssessmentID, &inq.PartnerID, &inq.PartnerName, &inq.PartnerType,
		&inq.PatientName, &inq.PatientPhone, &inq.PatientEmail, &inq.Country, &inq.Channel,
		&inq.Status, &inq.PreferredDate, &inq.PatientNotes, &inq.CoordinatorNotes,
		&inq.CreatedAt, &inq.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("getting inquiry by ID: %w", err)
	}
	return &inq, nil
}

// UpdateConsultationInquiryStatus updates status and coordinator notes.
func (r *Repository) UpdateConsultationInquiryStatus(ctx context.Context, id string, status int, notes *string) error {
	query := `
		UPDATE "ConsultationInquiry" SET
			"status" = $1,
			"coordinatorNotes" = COALESCE($2, "coordinatorNotes"),
			"updatedAt" = NOW()
		WHERE "id" = $3;
	`
	res, err := r.pool.Exec(ctx, query, status, notes, id)
	if err != nil {
		return fmt.Errorf("updating inquiry status: %w", err)
	}
	if res.RowsAffected() == 0 {
		return errors.New("no consultation inquiry found")
	}
	return nil
}

