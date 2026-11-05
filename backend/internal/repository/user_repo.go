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

// CreateUser inserts a new user (admin, doctor, staff) into "User".
func (r *Repository) CreateUser(ctx context.Context, u *models.User) (*models.User, error) {
	if u.ID == "" {
		u.ID = uuid.New().String()
	}
	if u.ClerkID == nil || *u.ClerkID == "" {
		u.ClerkID = &u.ID
	}


	now := time.Now()
	u.CreatedAt = now
	u.UpdatedAt = now

	query := `
		INSERT INTO "User" (
			"id", "clerkId", "email", "password", "firstName", "lastName", 
			"imageUrl", "role", "qualification", "experience", "mustChangePassword", 
			"createdAt", "updatedAt"
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
		RETURNING "id", "createdAt", "updatedAt";
	`

	err := r.pool.QueryRow(ctx, query,
		u.ID, u.ClerkID, u.Email, u.Password, u.FirstName, u.LastName,
		u.ImageURL, u.Role, u.Qualification, u.Experience, u.MustChangePassword,
		u.CreatedAt, u.UpdatedAt,
	).Scan(&u.ID, &u.CreatedAt, &u.UpdatedAt)

	if err != nil {
		return nil, fmt.Errorf("inserting user: %w", err)
	}

	return u, nil
}

// GetUserByID queries a user by primary key ID.
func (r *Repository) GetUserByID(ctx context.Context, id string) (*models.User, error) {
	query := `
		SELECT "id", "clerkId", "email", "password", "firstName", "lastName", 
		       "imageUrl", "role", "country", "qualification", "experience", "mustChangePassword", 
		       "createdAt", "updatedAt"
		FROM "User"
		WHERE "id" = $1;
	`

	var u models.User
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&u.ID, &u.ClerkID, &u.Email, &u.Password, &u.FirstName, &u.LastName,
		&u.ImageURL, &u.Role, &u.Country, &u.Qualification, &u.Experience, &u.MustChangePassword,
		&u.CreatedAt, &u.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying user by id: %w", err)
	}

	return &u, nil
}

// GetUserByEmail queries a user by email address.
func (r *Repository) GetUserByEmail(ctx context.Context, email string) (*models.User, error) {
	query := `
		SELECT "id", "clerkId", "email", "password", "firstName", "lastName", 
		       "imageUrl", "role", "country", "qualification", "experience", "mustChangePassword", 
		       "createdAt", "updatedAt"
		FROM "User"
		WHERE "email" = $1;
	`

	var u models.User
	err := r.pool.QueryRow(ctx, query, email).Scan(
		&u.ID, &u.ClerkID, &u.Email, &u.Password, &u.FirstName, &u.LastName,
		&u.ImageURL, &u.Role, &u.Country, &u.Qualification, &u.Experience, &u.MustChangePassword,
		&u.CreatedAt, &u.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying user by email: %w", err)
	}

	return &u, nil
}

// GetUserByClerkID queries a user by external Clerk ID.
func (r *Repository) GetUserByClerkID(ctx context.Context, clerkID string) (*models.User, error) {
	query := `
		SELECT "id", "clerkId", "email", "password", "firstName", "lastName", 
		       "imageUrl", "role", "country", "qualification", "experience", "mustChangePassword", 
		       "createdAt", "updatedAt"
		FROM "User"
		WHERE "clerkId" = $1;
	`

	var u models.User
	err := r.pool.QueryRow(ctx, query, clerkID).Scan(
		&u.ID, &u.ClerkID, &u.Email, &u.Password, &u.FirstName, &u.LastName,
		&u.ImageURL, &u.Role, &u.Country, &u.Qualification, &u.Experience, &u.MustChangePassword,
		&u.CreatedAt, &u.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying user by clerk id: %w", err)
	}

	return &u, nil
}

// UpdatePassword updates a user's hashed password and clears the mustChangePassword flag.
func (r *Repository) UpdatePassword(ctx context.Context, id, newPasswordHash string) error {
	query := `
		UPDATE "User"
		SET "password" = $1, "mustChangePassword" = false, "updatedAt" = $2
		WHERE "id" = $3;
	`

	cmd, err := r.pool.Exec(ctx, query, newPasswordHash, time.Now(), id)
	if err != nil {
		return fmt.Errorf("updating user password: %w", err)
	}

	if cmd.RowsAffected() == 0 {
		return ErrNotFound
	}

	return nil
}

// UpdateUserProfile updates allowed basic profile fields for the authenticated user.
// Critical fields like Name, Email, Role, and Country cannot be updated here.
func (r *Repository) UpdateUserProfile(ctx context.Context, id string, imageURL *string, qualification *string, experience *int) error {
	query := `
		UPDATE "User"
		SET "imageUrl" = COALESCE($1, "imageUrl"),
		    "qualification" = COALESCE($2, "qualification"),
		    "experience" = COALESCE($3, "experience"),
		    "updatedAt" = NOW()
		WHERE "id" = $4;
	`
	cmd, err := r.pool.Exec(ctx, query, imageURL, qualification, experience, id)
	if err != nil {
		return fmt.Errorf("updating user profile: %w", err)
	}
	if cmd.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// ListMedicalReviewers queries all users with DOCTOR or SUPERADMIN role.
func (r *Repository) ListMedicalReviewers(ctx context.Context) ([]models.User, error) {
	query := `
		SELECT "id", "clerkId", "email", "firstName", "lastName", "role", "qualification", "createdAt", "updatedAt"
		FROM "User"
		WHERE "role" IN ('DOCTOR', 'SUPERADMIN')
		ORDER BY "firstName" ASC;
	`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("listing medical reviewers: %w", err)
	}
	defer rows.Close()

	var reviewers []models.User
	for rows.Next() {
		var u models.User
		if err := rows.Scan(
			&u.ID, &u.ClerkID, &u.Email, &u.FirstName, &u.LastName,
			&u.Role, &u.Qualification, &u.CreatedAt, &u.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning medical reviewer: %w", err)
		}
		reviewers = append(reviewers, u)
	}
	if reviewers == nil {
		reviewers = []models.User{}
	}
	return reviewers, nil
}

// ListAllUsers queries all records from "User" ordered by createdAt descending.
// Sensitive fields like password and OTPs are stripped by models.User json tags.
func (r *Repository) ListAllUsers(ctx context.Context) ([]models.User, error) {
	query := `
		SELECT "id", "clerkId", "email", "firstName", "lastName", "imageUrl", 
		       "role", "country", "qualification", "experience", "mustChangePassword", 
		       "createdAt", "updatedAt"
		FROM "User"
		ORDER BY "createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("listing users: %w", err)
	}
	defer rows.Close()

	var users []models.User
	for rows.Next() {
		var u models.User
		if err := rows.Scan(
			&u.ID, &u.ClerkID, &u.Email, &u.FirstName, &u.LastName, &u.ImageURL,
			&u.Role, &u.Country, &u.Qualification, &u.Experience, &u.MustChangePassword,
			&u.CreatedAt, &u.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning user: %w", err)
		}
		users = append(users, u)
	}
	if users == nil {
		users = []models.User{}
	}
	return users, nil
}

// CreateStaffUser atomically creates a new staff account. If role is DOCTOR,
// it ensures synchronization to the Doctor table as well.
func (r *Repository) CreateStaffUser(ctx context.Context, u *models.User) (*models.User, error) {
	if u.ID == "" {
		u.ID = uuid.New().String()
	}
	now := time.Now()
	u.CreatedAt = now
	u.UpdatedAt = now
	u.MustChangePassword = true

	err := r.WithTx(ctx, func(tx pgx.Tx) error {
		userQuery := `
			INSERT INTO "User" (
				"id", "clerkId", "email", "password", "firstName", "lastName", 
				"imageUrl", "role", "country", "qualification", "experience", "mustChangePassword", 
				"createdAt", "updatedAt"
			) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14);
		`
		_, err := tx.Exec(ctx, userQuery,
			u.ID, u.ClerkID, u.Email, u.Password, u.FirstName, u.LastName,
			u.ImageURL, u.Role, u.Country, u.Qualification, u.Experience, u.MustChangePassword,
			u.CreatedAt, u.UpdatedAt,
		)
		if err != nil {
			return fmt.Errorf("inserting user: %w", err)
		}

		if u.Role == models.RoleDoctor {
			docName := ""
			fn := ""
			if u.FirstName != nil {
				fn = *u.FirstName
			}
			ln := ""
			if u.LastName != nil {
				ln = *u.LastName
			}
			docName = strings.TrimSpace(fn + " " + ln)
			if docName == "" {
				docName = u.Email
			}

			qual := ""
			if u.Qualification != nil {
				qual = *u.Qualification
			}
			exp := 0
			if u.Experience != nil {
				exp = *u.Experience
			}
			pwd := ""
			if u.Password != nil {
				pwd = *u.Password
			}

			docQuery := `
				INSERT INTO "Doctor" (
					"id", "name", "email", "qualification", "experience", "password", 
					"mustChangePassword", "role", "createdAt", "updatedAt"
				) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);
			`
			_, err = tx.Exec(ctx, docQuery,
				u.ID, docName, u.Email, qual, exp, pwd,
				u.MustChangePassword, "DOCTOR", u.CreatedAt, u.UpdatedAt,
			)
			if err != nil {
				return fmt.Errorf("inserting doctor sync record: %w", err)
			}
		}

		return nil
	})

	if err != nil {
		return nil, err
	}

	return u, nil
}

// ChangeUserPassword updates password and clears mustChangePassword for the user by ID.
// It also keeps Doctor records synchronized if applicable.
func (r *Repository) ChangeUserPassword(ctx context.Context, userID, newHashedPassword string) error {
	now := time.Now()
	return r.WithTx(ctx, func(tx pgx.Tx) error {
		userQuery := `
			UPDATE "User"
			SET "password" = $1, "mustChangePassword" = false, "updatedAt" = $2
			WHERE "id" = $3;
		`
		tag, err := tx.Exec(ctx, userQuery, newHashedPassword, now, userID)
		if err != nil {
			return fmt.Errorf("updating user password: %w", err)
		}

		// Also update Doctor table if record exists
		docQuery := `
			UPDATE "Doctor"
			SET "password" = $1, "mustChangePassword" = false, "updatedAt" = $2
			WHERE "id" = $3;
		`
		docTag, dErr := tx.Exec(ctx, docQuery, newHashedPassword, now, userID)
		if dErr != nil {
			return fmt.Errorf("updating doctor password: %w", dErr)
		}

		if tag.RowsAffected() == 0 && docTag.RowsAffected() == 0 {
			return ErrNotFound
		}

		return nil
	})
}

// GetUserRoleByEmail checks User, Doctor, and Patient tables to retrieve an account's role.
func (r *Repository) GetUserRoleByEmail(ctx context.Context, email string) (string, error) {
	// 1. Check User table
	var role string
	err := r.pool.QueryRow(ctx, `SELECT "role" FROM "User" WHERE LOWER("email") = LOWER($1);`, email).Scan(&role)
	if err == nil {
		return role, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return "", fmt.Errorf("querying user role: %w", err)
	}

	// 2. Check Doctor table
	var docRole string
	err = r.pool.QueryRow(ctx, `SELECT "role" FROM "Doctor" WHERE LOWER("email") = LOWER($1);`, email).Scan(&docRole)
	if err == nil {
		if docRole == "" {
			docRole = "DOCTOR"
		}
		return docRole, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return "", fmt.Errorf("querying doctor role: %w", err)
	}

	// 3. Check Patient table
	var patientID string
	err = r.pool.QueryRow(ctx, `SELECT "id" FROM "Patient" WHERE LOWER("email") = LOWER($1);`, email).Scan(&patientID)
	if err == nil {
		return "PATIENT", nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return "", fmt.Errorf("querying patient role: %w", err)
	}

	return "", ErrNotFound
}

// UpdateUserRole updates the role of a user by ID, enforcing security constraints:
// - Cannot modify a SUPERADMIN user.
// - Cannot assign the SUPERADMIN role via this API.
// - Synchronizes with the Doctor table if the user has a linked Doctor record.
func (r *Repository) UpdateUserRole(ctx context.Context, userID string, newRole models.Role) (*models.User, error) {
	return r.UpdateUserRoleAndCountry(ctx, userID, newRole, nil)
}

func (r *Repository) UpdateUserRoleAndCountry(ctx context.Context, userID string, newRole models.Role, country *string) (*models.User, error) {
	// Validate newRole is an acceptable role
	switch newRole {
	case models.RoleAdmin, models.RoleForeignAdmin, models.RoleDoctor, models.RoleNurse, models.RoleLabOwner, models.RolePending, models.RoleUser:
		// allowed
	case models.RoleSuperAdmin:
		return nil, errors.New("cannot assign superadmin role")
	default:
		return nil, fmt.Errorf("invalid role: %s", newRole)
	}

	var updatedUser *models.User
	now := time.Now()

	err := r.WithTx(ctx, func(tx pgx.Tx) error {
		// 1. Fetch current user role with row-lock
		var currentRole models.Role
		queryCurrent := `SELECT "role" FROM "User" WHERE "id" = $1 FOR UPDATE;`
		err := tx.QueryRow(ctx, queryCurrent, userID).Scan(&currentRole)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrNotFound
			}
			return fmt.Errorf("fetching current user role: %w", err)
		}

		if currentRole == models.RoleSuperAdmin {
			return errors.New("cannot modify superadmin user role")
		}

		// 2. Update User table
		updateQuery := `
			UPDATE "User"
			SET "role" = $1, "country" = COALESCE($2, "country"), "updatedAt" = $3
			WHERE "id" = $4
			RETURNING "id", "clerkId", "email", "firstName", "lastName", "imageUrl", 
			          "role", "country", "qualification", "experience", "mustChangePassword", 
			          "createdAt", "updatedAt";
		`
		var u models.User
		err = tx.QueryRow(ctx, updateQuery, newRole, country, now, userID).Scan(
			&u.ID, &u.ClerkID, &u.Email, &u.FirstName, &u.LastName, &u.ImageURL,
			&u.Role, &u.Country, &u.Qualification, &u.Experience, &u.MustChangePassword,
			&u.CreatedAt, &u.UpdatedAt,
		)
		if err != nil {
			return fmt.Errorf("updating user role: %w", err)
		}

		// 3. Update Doctor table if record exists
		docUpdateQuery := `UPDATE "Doctor" SET "role" = $1, "updatedAt" = $2 WHERE "id" = $3;`
		_, _ = tx.Exec(ctx, docUpdateQuery, string(newRole), now, userID)

		updatedUser = &u
		return nil
	})

	if err != nil {
		return nil, err
	}

	return updatedUser, nil
}

