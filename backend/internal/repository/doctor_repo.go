package repository

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"healcancer/backend/internal/models"
)

// CreateDoctor inserts a new doctor profile into "Doctor".
func (r *Repository) CreateDoctor(ctx context.Context, d *models.Doctor) (*models.Doctor, error) {
	if d.ID == "" {
		d.ID = uuid.New().String()
	}
	now := time.Now()
	d.CreatedAt = now
	d.UpdatedAt = now
	if d.Role == "" {
		d.Role = "DOCTOR"
	}

	query := `
		INSERT INTO "Doctor" (
			"id", "name", "email", "qualification", "experience", "password", 
			"mustChangePassword", "role", "createdAt", "updatedAt"
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		RETURNING "id", "createdAt", "updatedAt";
	`

	err := r.pool.QueryRow(ctx, query,
		d.ID, d.Name, d.Email, d.Qualification, d.Experience, d.Password,
		d.MustChangePassword, d.Role, d.CreatedAt, d.UpdatedAt,
	).Scan(&d.ID, &d.CreatedAt, &d.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("inserting doctor: %w", err)
	}

	return d, nil
}

// GetDoctorByID retrieves a doctor profile by primary key ID.
func (r *Repository) GetDoctorByID(ctx context.Context, id string) (*models.Doctor, error) {
	query := `
		SELECT "id", "name", "email", "qualification", "experience", "password", 
		       "mustChangePassword", "role", "createdAt", "updatedAt"
		FROM "Doctor"
		WHERE "id" = $1;
	`

	var d models.Doctor
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&d.ID, &d.Name, &d.Email, &d.Qualification, &d.Experience, &d.Password,
		&d.MustChangePassword, &d.Role, &d.CreatedAt, &d.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying doctor by id: %w", err)
	}

	return &d, nil
}

// GetDoctorByEmail retrieves a doctor profile by email.
func (r *Repository) GetDoctorByEmail(ctx context.Context, email string) (*models.Doctor, error) {
	query := `
		SELECT "id", "name", "email", "qualification", "experience", "password", 
		       "mustChangePassword", "role", "createdAt", "updatedAt"
		FROM "Doctor"
		WHERE "email" = $1;
	`

	var d models.Doctor
	err := r.pool.QueryRow(ctx, query, email).Scan(
		&d.ID, &d.Name, &d.Email, &d.Qualification, &d.Experience, &d.Password,
		&d.MustChangePassword, &d.Role, &d.CreatedAt, &d.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying doctor by email: %w", err)
	}

	return &d, nil
}

// UpdateDoctorPassword updates the password and resets mustChangePassword for a doctor by ID and/or email.
// It also updates the User table if a matching email or ID exists, within an atomic transaction.
func (r *Repository) UpdateDoctorPassword(ctx context.Context, doctorID, email, hashedPassword string) error {
	now := time.Now()
	return r.WithTx(ctx, func(tx pgx.Tx) error {
		// Update Doctor table
		queryDoc := `
			UPDATE "Doctor"
			SET "password" = $1, "mustChangePassword" = false, "updatedAt" = $2
			WHERE "id" = $3 OR ("email" = $4 AND $4 != '');
		`
		tag, err := tx.Exec(ctx, queryDoc, hashedPassword, now, doctorID, email)
		if err != nil {
			return fmt.Errorf("updating doctor password: %w", err)
		}
		if tag.RowsAffected() == 0 {
			return ErrNotFound
		}

		// Also update User table if matching email or id exists
		queryUser := `
			UPDATE "User"
			SET "password" = $1, "mustChangePassword" = false, "updatedAt" = $2
			WHERE "id" = $3 OR ("email" = $4 AND $4 != '');
		`
		_, _ = tx.Exec(ctx, queryUser, hashedPassword, now, doctorID, email)

		return nil
	})
}

// DoctorListItem matches the frontend format for GET /api/dashboard/doctors.
type DoctorListItem struct {
	ID                 string    `json:"id"`
	FirstName          *string   `json:"firstName,omitempty"`
	LastName           *string   `json:"lastName,omitempty"`
	Name               string    `json:"name"`
	Email              string    `json:"email"`
	Qualification      *string   `json:"qualification,omitempty"`
	Experience         *int      `json:"experience,omitempty"`
	Role               string    `json:"role"`
	CreatedAt          time.Time `json:"createdAt"`
	MustChangePassword bool      `json:"mustChangePassword"`
}

// ListDoctors retrieves all doctors from "User" ordered by createdAt descending.
func (r *Repository) ListDoctors(ctx context.Context) ([]DoctorListItem, error) {
	query := `
		SELECT "id", "firstName", "lastName", "email", "qualification", "experience", "role", "createdAt", "mustChangePassword"
		FROM "User"
		WHERE "role" = 'DOCTOR'
		ORDER BY "createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("querying doctor list: %w", err)
	}
	defer rows.Close()

	var list []DoctorListItem
	for rows.Next() {
		var item DoctorListItem
		if err := rows.Scan(
			&item.ID, &item.FirstName, &item.LastName, &item.Email,
			&item.Qualification, &item.Experience, &item.Role,
			&item.CreatedAt, &item.MustChangePassword,
		); err != nil {
			return nil, fmt.Errorf("scanning doctor item: %w", err)
		}

		fn := ""
		if item.FirstName != nil {
			fn = *item.FirstName
		}
		ln := ""
		if item.LastName != nil {
			ln = *item.LastName
		}
		item.Name = strings.TrimSpace(fn + " " + ln)

		list = append(list, item)
	}

	if list == nil {
		list = []DoctorListItem{}
	}
	return list, nil
}

// CreateDoctorAccount atomically inserts a doctor into both "User" and "Doctor" tables.
func (r *Repository) CreateDoctorAccount(ctx context.Context, u *models.User, docName string, rawExperience int) (*models.User, error) {
	if u.ID == "" {
		u.ID = uuid.New().String()
	}
	now := time.Now()
	u.CreatedAt = now
	u.UpdatedAt = now
	u.Role = models.RoleDoctor
	u.MustChangePassword = true

	qual := ""
	if u.Qualification != nil {
		qual = *u.Qualification
	}

	pwd := ""
	if u.Password != nil {
		pwd = *u.Password
	}

	err := r.WithTx(ctx, func(tx pgx.Tx) error {
		// 1. Insert into User table
		userQuery := `
			INSERT INTO "User" (
				"id", "clerkId", "email", "password", "firstName", "lastName", 
				"imageUrl", "role", "qualification", "experience", "mustChangePassword", 
				"createdAt", "updatedAt"
			) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13);
		`
		_, err := tx.Exec(ctx, userQuery,
			u.ID, u.ClerkID, u.Email, u.Password, u.FirstName, u.LastName,
			u.ImageURL, u.Role, u.Qualification, u.Experience, u.MustChangePassword,
			u.CreatedAt, u.UpdatedAt,
		)
		if err != nil {
			return fmt.Errorf("inserting user record: %w", err)
		}

		// 2. Insert into Doctor table
		docQuery := `
			INSERT INTO "Doctor" (
				"id", "name", "email", "qualification", "experience", "password", 
				"mustChangePassword", "role", "createdAt", "updatedAt"
			) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);
		`
		_, err = tx.Exec(ctx, docQuery,
			u.ID, docName, u.Email, qual, rawExperience, pwd,
			u.MustChangePassword, "DOCTOR", u.CreatedAt, u.UpdatedAt,
		)
		if err != nil {
			return fmt.Errorf("inserting doctor record: %w", err)
		}

		return nil
	})

	if err != nil {
		return nil, err
	}

	return u, nil
}

// ResetDoctorPassword securely resets a doctor's password and sets mustChangePassword to true.
// It verifies that the target account is indeed a doctor, preventing arbitrary account resets.
func (r *Repository) ResetDoctorPassword(ctx context.Context, doctorID, newHashedPassword string) error {
	now := time.Now()
	return r.WithTx(ctx, func(tx pgx.Tx) error {
		// 1. Verify account exists and is a doctor
		var role string
		var email string
		checkQuery := `SELECT "role", "email" FROM "User" WHERE "id" = $1;`
		err := tx.QueryRow(ctx, checkQuery, doctorID).Scan(&role, &email)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				// Check standalone Doctor table
				docCheckQuery := `SELECT "role", "email" FROM "Doctor" WHERE "id" = $1;`
				dErr := tx.QueryRow(ctx, docCheckQuery, doctorID).Scan(&role, &email)
				if dErr != nil {
					if errors.Is(dErr, pgx.ErrNoRows) {
						return ErrNotFound
					}
					return fmt.Errorf("querying doctor record: %w", dErr)
				}
			} else {
				return fmt.Errorf("querying user record: %w", err)
			}
		}

		if role != string(models.RoleDoctor) && role != "DOCTOR" {
			return errors.New("target account is not a doctor")
		}

		// 2. Update User table
		userUpdateQuery := `
			UPDATE "User"
			SET "password" = $1, "mustChangePassword" = true, "updatedAt" = $2
			WHERE "id" = $3;
		`
		_, _ = tx.Exec(ctx, userUpdateQuery, newHashedPassword, now, doctorID)

		// 3. Update Doctor table
		docUpdateQuery := `
			UPDATE "Doctor"
			SET "password" = $1, "mustChangePassword" = true, "updatedAt" = $2
			WHERE "id" = $3 OR ("email" = $4 AND $4 != '');
		`
		_, _ = tx.Exec(ctx, docUpdateQuery, newHashedPassword, now, doctorID, email)

		return nil
	})
}
