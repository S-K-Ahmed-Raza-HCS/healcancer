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

// CreateDataRecord inserts a record into "DataRecord".
func (r *Repository) CreateDataRecord(ctx context.Context, dr *models.DataRecord) (*models.DataRecord, error) {
	if dr.ID == "" {
		dr.ID = uuid.New().String()
	}
	now := time.Now()
	dr.CreatedAt = now
	dr.UpdatedAt = now
	if dr.Status == "" {
		dr.Status = "pending"
	}

	query := `
		INSERT INTO "DataRecord" ("id", "title", "description", "status", "createdAt", "updatedAt")
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING "id", "createdAt", "updatedAt";
	`
	err := r.pool.QueryRow(ctx, query,
		dr.ID, dr.Title, dr.Description, dr.Status, dr.CreatedAt, dr.UpdatedAt,
	).Scan(&dr.ID, &dr.CreatedAt, &dr.UpdatedAt)
	if err != nil {
		return nil, fmt.Errorf("inserting data record: %w", err)
	}
	return dr, nil
}

// GetDataRecordByID queries a data record by ID.
func (r *Repository) GetDataRecordByID(ctx context.Context, id string) (*models.DataRecord, error) {
	query := `
		SELECT "id", "title", "description", "status", "createdAt", "updatedAt"
		FROM "DataRecord" WHERE "id" = $1;
	`
	var dr models.DataRecord
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&dr.ID, &dr.Title, &dr.Description, &dr.Status, &dr.CreatedAt, &dr.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying data record: %w", err)
	}
	return &dr, nil
}

// ListDataRecords retrieves all data records.
func (r *Repository) ListDataRecords(ctx context.Context) ([]models.DataRecord, error) {
	query := `
		SELECT "id", "title", "description", "status", "createdAt", "updatedAt"
		FROM "DataRecord"
		ORDER BY "createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("listing data records: %w", err)
	}
	defer rows.Close()

	var records []models.DataRecord
	for rows.Next() {
		var dr models.DataRecord
		if err := rows.Scan(&dr.ID, &dr.Title, &dr.Description, &dr.Status, &dr.CreatedAt, &dr.UpdatedAt); err != nil {
			return nil, fmt.Errorf("scanning data record: %w", err)
		}
		records = append(records, dr)
	}
	if records == nil {
		records = []models.DataRecord{}
	}
	return records, nil
}

// CreateContactInquiry inserts an inquiry into "ContactInquiry".
func (r *Repository) CreateContactInquiry(ctx context.Context, ci *models.ContactInquiry) (*models.ContactInquiry, error) {
	if ci.ID == "" {
		ci.ID = uuid.New().String()
	}
	now := time.Now()
	ci.CreatedAt = now
	ci.UpdatedAt = now
	if ci.Status == "" {
		ci.Status = "pending"
	}

	query := `
		INSERT INTO "ContactInquiry" ("id", "fullName", "email", "whoFor", "message", "phone", "agree", "status", "createdAt", "updatedAt")
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		RETURNING "id", "createdAt", "updatedAt";
	`
	err := r.pool.QueryRow(ctx, query,
		ci.ID, ci.FullName, ci.Email, ci.WhoFor, ci.Message, ci.Phone, ci.Agree, ci.Status, ci.CreatedAt, ci.UpdatedAt,
	).Scan(&ci.ID, &ci.CreatedAt, &ci.UpdatedAt)
	if err != nil {
		return nil, fmt.Errorf("inserting contact inquiry: %w", err)
	}
	return ci, nil
}

// GetContactInquiryByID retrieves a contact inquiry by ID.
func (r *Repository) GetContactInquiryByID(ctx context.Context, id string) (*models.ContactInquiry, error) {
	query := `
		SELECT "id", "fullName", "email", "whoFor", "message", "phone", "agree", "status", "createdAt", "updatedAt"
		FROM "ContactInquiry" WHERE "id" = $1;
	`
	var ci models.ContactInquiry
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&ci.ID, &ci.FullName, &ci.Email, &ci.WhoFor, &ci.Message, &ci.Phone, &ci.Agree, &ci.Status, &ci.CreatedAt, &ci.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying contact inquiry: %w", err)
	}
	return &ci, nil
}

// ListContactInquiries retrieves all contact inquiries ordered by createdAt DESC.
func (r *Repository) ListContactInquiries(ctx context.Context) ([]*models.ContactInquiry, error) {
	query := `
		SELECT "id", "fullName", "email", "whoFor", "message", "phone", "agree", "status", "createdAt", "updatedAt"
		FROM "ContactInquiry"
		ORDER BY "createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("querying contact inquiries: %w", err)
	}
	defer rows.Close()

	var inquiries []*models.ContactInquiry
	for rows.Next() {
		var ci models.ContactInquiry
		if err := rows.Scan(
			&ci.ID, &ci.FullName, &ci.Email, &ci.WhoFor, &ci.Message, &ci.Phone, &ci.Agree, &ci.Status, &ci.CreatedAt, &ci.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning contact inquiry: %w", err)
		}
		inquiries = append(inquiries, &ci)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterating contact inquiries: %w", err)
	}
	if inquiries == nil {
		inquiries = []*models.ContactInquiry{}
	}
	return inquiries, nil
}

// CountContactInquiries returns the total count of rows in ContactInquiry.
func (r *Repository) CountContactInquiries(ctx context.Context) (int64, error) {
	var count int64
	err := r.pool.QueryRow(ctx, `SELECT COUNT(*) FROM "ContactInquiry";`).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("counting contact inquiries: %w", err)
	}
	return count, nil
}

// CountDataRecords returns the total count of rows in DataRecord.
func (r *Repository) CountDataRecords(ctx context.Context) (int64, error) {
	var count int64
	err := r.pool.QueryRow(ctx, `SELECT COUNT(*) FROM "DataRecord";`).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("counting data records: %w", err)
	}
	return count, nil
}

// CountUsers returns the total count of rows in User.
func (r *Repository) CountUsers(ctx context.Context) (int64, error) {
	var count int64
	err := r.pool.QueryRow(ctx, `SELECT COUNT(*) FROM "User";`).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("counting users: %w", err)
	}
	return count, nil
}
