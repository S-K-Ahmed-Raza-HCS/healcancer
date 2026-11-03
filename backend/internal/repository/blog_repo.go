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

// CreateAuthor inserts a new content author into "Author".
func (r *Repository) CreateAuthor(ctx context.Context, a *models.Author) (*models.Author, error) {
	if a.ID == "" {
		a.ID = uuid.New().String()
	}
	now := time.Now()
	a.CreatedAt = now
	a.UpdatedAt = now

	query := `
		INSERT INTO "Author" ("id", "name", "image", "description", "occupation", "position", "createdAt", "updatedAt")
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
		RETURNING "id", "createdAt", "updatedAt";
	`
	err := r.pool.QueryRow(ctx, query,
		a.ID, a.Name, a.Image, a.Description, a.Occupation, a.Position, a.CreatedAt, a.UpdatedAt,
	).Scan(&a.ID, &a.CreatedAt, &a.UpdatedAt)
	if err != nil {
		return nil, fmt.Errorf("inserting author: %w", err)
	}
	return a, nil
}

// GetAuthorByID queries an author by primary key ID.
func (r *Repository) GetAuthorByID(ctx context.Context, id string) (*models.Author, error) {
	query := `
		SELECT "id", "name", "image", "description", "occupation", "position", "createdAt", "updatedAt"
		FROM "Author" WHERE "id" = $1;
	`
	var a models.Author
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&a.ID, &a.Name, &a.Image, &a.Description, &a.Occupation, &a.Position, &a.CreatedAt, &a.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying author: %w", err)
	}
	return &a, nil
}

// CreateReviewer inserts a clinical reviewer into "Reviewer".
func (r *Repository) CreateReviewer(ctx context.Context, rev *models.Reviewer) (*models.Reviewer, error) {
	if rev.ID == "" {
		rev.ID = uuid.New().String()
	}
	now := time.Now()
	rev.CreatedAt = now
	rev.UpdatedAt = now

	query := `
		INSERT INTO "Reviewer" (
			"id", "name", "image", "description", "occupation", "signatureQuote", 
			"career", "officeLocation", "createdAt", "updatedAt"
		) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
		RETURNING "id", "createdAt", "updatedAt";
	`
	err := r.pool.QueryRow(ctx, query,
		rev.ID, rev.Name, rev.Image, rev.Description, rev.Occupation, rev.SignatureQuote,
		rev.Career, rev.OfficeLocation, rev.CreatedAt, rev.UpdatedAt,
	).Scan(&rev.ID, &rev.CreatedAt, &rev.UpdatedAt)
	if err != nil {
		return nil, fmt.Errorf("inserting reviewer: %w", err)
	}
	return rev, nil
}

// GetReviewerByID queries a reviewer by primary key ID.
func (r *Repository) GetReviewerByID(ctx context.Context, id string) (*models.Reviewer, error) {
	query := `
		SELECT "id", "name", "image", "description", "occupation", "signatureQuote", 
		       "career", "officeLocation", "createdAt", "updatedAt"
		FROM "Reviewer" WHERE "id" = $1;
	`
	var rev models.Reviewer
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&rev.ID, &rev.Name, &rev.Image, &rev.Description, &rev.Occupation, &rev.SignatureQuote,
		&rev.Career, &rev.OfficeLocation, &rev.CreatedAt, &rev.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying reviewer: %w", err)
	}
	return &rev, nil
}

// ListAuthors queries all authors ordered by name ascending.
func (r *Repository) ListAuthors(ctx context.Context) ([]models.Author, error) {
	query := `
		SELECT "id", "name", "image", "description", "occupation", "position", "createdAt", "updatedAt"
		FROM "Author" ORDER BY "name" ASC;
	`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("listing authors: %w", err)
	}
	defer rows.Close()

	var authors []models.Author
	for rows.Next() {
		var a models.Author
		if err := rows.Scan(&a.ID, &a.Name, &a.Image, &a.Description, &a.Occupation, &a.Position, &a.CreatedAt, &a.UpdatedAt); err != nil {
			return nil, fmt.Errorf("scanning author: %w", err)
		}
		authors = append(authors, a)
	}
	if authors == nil {
		authors = []models.Author{}
	}
	return authors, nil
}

// UpdateAuthor updates an existing author profile.
func (r *Repository) UpdateAuthor(ctx context.Context, a *models.Author) (*models.Author, error) {
	query := `
		UPDATE "Author"
		SET "name" = $1, "image" = $2, "description" = $3, "occupation" = $4, "position" = $5, "updatedAt" = NOW()
		WHERE "id" = $6
		RETURNING "updatedAt";
	`
	err := r.pool.QueryRow(ctx, query, a.Name, a.Image, a.Description, a.Occupation, a.Position, a.ID).Scan(&a.UpdatedAt)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("updating author: %w", err)
	}
	return a, nil
}

// DeleteAuthor deletes an author record.
func (r *Repository) DeleteAuthor(ctx context.Context, id string) error {
	query := `DELETE FROM "Author" WHERE "id" = $1;`
	cmd, err := r.pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("deleting author: %w", err)
	}
	if cmd.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// ListReviewers queries all reviewers ordered by name ascending.
func (r *Repository) ListReviewers(ctx context.Context) ([]models.Reviewer, error) {
	query := `
		SELECT "id", "name", "image", "description", "occupation", "signatureQuote", 
		       "career", "officeLocation", "createdAt", "updatedAt"
		FROM "Reviewer" ORDER BY "name" ASC;
	`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("listing reviewers: %w", err)
	}
	defer rows.Close()

	var reviewers []models.Reviewer
	for rows.Next() {
		var rev models.Reviewer
		if err := rows.Scan(
			&rev.ID, &rev.Name, &rev.Image, &rev.Description, &rev.Occupation, &rev.SignatureQuote,
			&rev.Career, &rev.OfficeLocation, &rev.CreatedAt, &rev.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning reviewer: %w", err)
		}
		reviewers = append(reviewers, rev)
	}
	if reviewers == nil {
		reviewers = []models.Reviewer{}
	}
	return reviewers, nil
}

// UpdateReviewer updates an existing reviewer profile.
func (r *Repository) UpdateReviewer(ctx context.Context, rev *models.Reviewer) (*models.Reviewer, error) {
	query := `
		UPDATE "Reviewer"
		SET "name" = $1, "image" = $2, "description" = $3, "occupation" = $4, 
		    "signatureQuote" = $5, "career" = $6, "officeLocation" = $7, "updatedAt" = NOW()
		WHERE "id" = $8
		RETURNING "updatedAt";
	`
	err := r.pool.QueryRow(ctx, query,
		rev.Name, rev.Image, rev.Description, rev.Occupation,
		rev.SignatureQuote, rev.Career, rev.OfficeLocation, rev.ID,
	).Scan(&rev.UpdatedAt)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("updating reviewer: %w", err)
	}
	return rev, nil
}

// CreateBlog inserts a new article into "Blog".
func (r *Repository) CreateBlog(ctx context.Context, b *models.Blog) (*models.Blog, error) {
	if b.ID == "" {
		b.ID = uuid.New().String()
	}
	now := time.Now()
	b.CreatedAt = now
	b.UpdatedAt = now
	if b.Status == "" {
		b.Status = models.BlogDraft
	}

	query := `
		INSERT INTO "Blog" (
			"id", "title", "slug", "content", "status", "isFeatured", "authorId", 
			"approvedBy", "rejectionReason", "featuredImage", "blogAuthorId", 
			"reviewerId", "seoTitle", "seoDescription", "seoKeywords", "directSummary", 
			"featuredImageAlt", "structuredData", "originalBlogId", 
			"createdAt", "updatedAt"
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21
		)
		RETURNING "id", "createdAt", "updatedAt";
	`
	err := r.pool.QueryRow(ctx, query,
		b.ID, b.Title, b.Slug, b.Content, b.Status, b.IsFeatured, b.AuthorID,
		b.ApprovedBy, b.RejectionReason, b.FeaturedImage, b.BlogAuthorID,
		b.ReviewerID, b.SEOTitle, b.SEODescription, b.SEOKeywords, b.DirectSummary,
		b.FeaturedImageAlt, b.StructuredData, b.OriginalBlogID, b.CreatedAt, b.UpdatedAt,
	).Scan(&b.ID, &b.CreatedAt, &b.UpdatedAt)
	if err != nil {
		return nil, fmt.Errorf("inserting blog: %w", err)
	}
	return b, nil
}

// GetBlogBySlug queries an article by unique URL slug.
func (r *Repository) GetBlogBySlug(ctx context.Context, slug string) (*models.Blog, error) {
	query := `
		SELECT "id", "title", "slug", "content", "status", "isFeatured", "authorId", 
		       "approvedBy", "rejectionReason", "featuredImage", "blogAuthorId", 
		       "reviewerId", "seoTitle", "seoDescription", "seoKeywords", "directSummary", 
		       "featuredImageAlt", "structuredData", "originalBlogId", 
			"createdAt", "updatedAt"
		FROM "Blog" WHERE "slug" = $1;
	`
	var b models.Blog
	err := r.pool.QueryRow(ctx, query, slug).Scan(
		&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
		&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
		&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying blog by slug: %w", err)
	}
	return &b, nil
}

// GetBlogByID queries an article by primary key ID.
func (r *Repository) GetBlogByID(ctx context.Context, id string) (*models.Blog, error) {
	query := `
		SELECT "id", "title", "slug", "content", "status", "isFeatured", "authorId", 
		       "approvedBy", "rejectionReason", "featuredImage", "blogAuthorId", 
		       "reviewerId", "seoTitle", "seoDescription", "seoKeywords", "directSummary", 
		       "featuredImageAlt", "structuredData", "originalBlogId", 
			"createdAt", "updatedAt"
		FROM "Blog" WHERE "id" = $1;
	`
	var b models.Blog
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
		&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
		&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying blog by id: %w", err)
	}
	return &b, nil
}

// UpdateBlogStatus updates the publication status of an editorial post.
func (r *Repository) UpdateBlogStatus(ctx context.Context, id string, status models.BlogStatus, approvedBy *string) error {
	query := `
		UPDATE "Blog"
		SET "status" = $1, "approvedBy" = $2, "updatedAt" = NOW()
		WHERE "id" = $3;
	`
	cmd, err := r.pool.Exec(ctx, query, status, approvedBy, id)
	if err != nil {
		return fmt.Errorf("updating blog status: %w", err)
	}
	if cmd.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// CountBlogsByAuthorID returns the number of blogs associated with an author profile.
func (r *Repository) CountBlogsByAuthorID(ctx context.Context, authorID string) (int, error) {
	query := `SELECT COUNT(*) FROM "Blog" WHERE "blogAuthorId" = $1;`
	var count int
	if err := r.pool.QueryRow(ctx, query, authorID).Scan(&count); err != nil {
		return 0, fmt.Errorf("counting blogs by author id: %w", err)
	}
	return count, nil
}

// CountBlogsByReviewerID returns the number of blogs associated with a reviewer profile.
func (r *Repository) CountBlogsByReviewerID(ctx context.Context, reviewerID string) (int, error) {
	query := `SELECT COUNT(*) FROM "Blog" WHERE "reviewerId" = $1;`
	var count int
	if err := r.pool.QueryRow(ctx, query, reviewerID).Scan(&count); err != nil {
		return 0, fmt.Errorf("counting blogs by reviewer id: %w", err)
	}
	return count, nil
}

// DeleteReviewer deletes a reviewer record.
func (r *Repository) DeleteReviewer(ctx context.Context, id string) error {
	query := `DELETE FROM "Reviewer" WHERE "id" = $1;`
	cmd, err := r.pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("deleting reviewer: %w", err)
	}
	if cmd.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// ListBlogsByAuthor lists all blogs authored by a specific user (ordered by updatedAt desc).
func (r *Repository) ListBlogsByAuthor(ctx context.Context, authorClerkID string) ([]models.Blog, error) {
	query := `
		SELECT "id", "title", "slug", "content", "status", "isFeatured", "authorId", 
		       "approvedBy", "rejectionReason", "featuredImage", "blogAuthorId", 
		       "reviewerId", "seoTitle", "seoDescription", "seoKeywords", "directSummary", 
		       "featuredImageAlt", "structuredData", "originalBlogId", 
			"createdAt", "updatedAt"
		FROM "Blog"
		WHERE "authorId" = $1
		ORDER BY "updatedAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query, authorClerkID)
	if err != nil {
		return nil, fmt.Errorf("listing blogs by author: %w", err)
	}
	defer rows.Close()

	var blogs []models.Blog
	for rows.Next() {
		var b models.Blog
		if err := rows.Scan(
			&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
			&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
			&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scanning blog: %w", err)
		}
		blogs = append(blogs, b)
	}
	if blogs == nil {
		blogs = []models.Blog{}
	}
	return blogs, nil
}

// ListBlogsAdmin queries blogs with optional status filters and author user details.
func (r *Repository) ListBlogsAdmin(ctx context.Context, statuses []models.BlogStatus) ([]models.BlogWithAuthor, error) {
	query := `
		SELECT b."id", b."title", b."slug", b."content", b."status", b."isFeatured", b."authorId", 
		       b."approvedBy", b."rejectionReason", b."featuredImage", b."blogAuthorId", 
		       b."reviewerId", b."seoTitle", b."seoDescription", b."seoKeywords", b."directSummary", 
		       b."featuredImageAlt", b."structuredData", b."originalBlogId", 
		       b."createdAt", b."updatedAt",
		       u."id", u."clerkId", u."firstName", u."lastName", u."email", u."imageUrl"
		FROM "Blog" b
		LEFT JOIN "User" u ON b."authorId" = u."clerkId"
	`
	var rows pgx.Rows
	var err error
	if len(statuses) > 0 {
		query += ` WHERE b."status" = ANY($1) ORDER BY b."updatedAt" DESC;`
		statusStrings := make([]string, len(statuses))
		for i, s := range statuses {
			statusStrings[i] = string(s)
		}
		rows, err = r.pool.Query(ctx, query, statusStrings)
	} else {
		query += ` ORDER BY b."updatedAt" DESC;`
		rows, err = r.pool.Query(ctx, query)
	}
	if err != nil {
		return nil, fmt.Errorf("querying admin blogs: %w", err)
	}
	defer rows.Close()

	var result []models.BlogWithAuthor
	for rows.Next() {
		var b models.BlogWithAuthor
		var u models.UserSummary
		var uID, uClerkID, uFirstName, uLastName, uEmail, uImageURL *string
		if err := rows.Scan(
			&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
			&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
			&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
			&uID, &uClerkID, &uFirstName, &uLastName, &uEmail, &uImageURL,
		); err != nil {
			return nil, fmt.Errorf("scanning admin blog: %w", err)
		}
		if uID != nil {
			u.ID = *uID
			u.ClerkID = uClerkID
			u.FirstName = uFirstName
			u.LastName = uLastName
			u.Email = uEmail
			u.ImageURL = uImageURL
			b.Author = &u
		}
		result = append(result, b)
	}
	if result == nil {
		result = []models.BlogWithAuthor{}
	}
	return result, nil
}

// ListBlogsPending queries blogs awaiting superadmin approval ordered by createdAt desc.
func (r *Repository) ListBlogsPending(ctx context.Context) ([]models.BlogWithAuthor, error) {
	query := `
		SELECT b."id", b."title", b."slug", b."content", b."status", b."isFeatured", b."authorId", 
		       b."approvedBy", b."rejectionReason", b."featuredImage", b."blogAuthorId", 
		       b."reviewerId", b."seoTitle", b."seoDescription", b."seoKeywords", b."directSummary", 
		       b."featuredImageAlt", b."structuredData", b."originalBlogId", 
		       b."createdAt", b."updatedAt",
		       u."id", u."clerkId", u."firstName", u."lastName", u."email", u."imageUrl"
		FROM "Blog" b
		LEFT JOIN "User" u ON b."authorId" = u."clerkId"
		WHERE b."status" = 'PENDING_APPROVAL'
		ORDER BY b."createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("querying pending blogs: %w", err)
	}
	defer rows.Close()

	var result []models.BlogWithAuthor
	for rows.Next() {
		var b models.BlogWithAuthor
		var u models.UserSummary
		var uID, uClerkID, uFirstName, uLastName, uEmail, uImageURL *string
		if err := rows.Scan(
			&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
			&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
			&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
			&uID, &uClerkID, &uFirstName, &uLastName, &uEmail, &uImageURL,
		); err != nil {
			return nil, fmt.Errorf("scanning pending blog: %w", err)
		}
		if uID != nil {
			u.ID = *uID
			u.ClerkID = uClerkID
			u.FirstName = uFirstName
			u.LastName = uLastName
			u.Email = uEmail
			u.ImageURL = uImageURL
			b.Author = &u
		}
		result = append(result, b)
	}
	if result == nil {
		result = []models.BlogWithAuthor{}
	}
	return result, nil
}

// GetBlogDetailByID queries a single blog with its related author user, blogAuthor profile, and reviewer.
func (r *Repository) GetBlogDetailByID(ctx context.Context, id string) (*models.BlogDetail, error) {
	query := `
		SELECT b."id", b."title", b."slug", b."content", b."status", b."isFeatured", b."authorId", 
		       b."approvedBy", b."rejectionReason", b."featuredImage", b."blogAuthorId", 
		       b."reviewerId", b."seoTitle", b."seoDescription", b."seoKeywords", b."directSummary", 
		       b."featuredImageAlt", b."structuredData", b."originalBlogId", 
		       b."createdAt", b."updatedAt",
		       u."id", u."clerkId", u."firstName", u."lastName", u."email", u."imageUrl",
		       a."id", a."name", a."image", a."description", a."occupation", a."position", a."createdAt", a."updatedAt",
		       rev."id", rev."name", rev."image", rev."description", rev."occupation", rev."signatureQuote", rev."career", rev."officeLocation", rev."createdAt", rev."updatedAt"
		FROM "Blog" b
		LEFT JOIN "User" u ON b."authorId" = u."clerkId"
		LEFT JOIN "Author" a ON b."blogAuthorId" = a."id"
		LEFT JOIN "Reviewer" rev ON b."reviewerId" = rev."id"
		WHERE b."id" = $1;
	`
	var b models.BlogDetail
	var u models.UserSummary
	var uID, uClerkID, uFirstName, uLastName, uEmail, uImageURL *string
	var a models.Author
	var aID, aName, aImage, aDescription, aOccupation, aPosition *string
	var aCreatedAt, aUpdatedAt *time.Time
	var rev models.Reviewer
	var revID, revName, revImage, revDescription, revOccupation, revSignatureQuote, revOfficeLoc *string
	var revCareer []byte
	var revCreatedAt, revUpdatedAt *time.Time

	err := r.pool.QueryRow(ctx, query, id).Scan(
		&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
		&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
		&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
		&uID, &uClerkID, &uFirstName, &uLastName, &uEmail, &uImageURL,
		&aID, &aName, &aImage, &aDescription, &aOccupation, &aPosition, &aCreatedAt, &aUpdatedAt,
		&revID, &revName, &revImage, &revDescription, &revOccupation, &revSignatureQuote, &revCareer, &revOfficeLoc, &revCreatedAt, &revUpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying blog detail: %w", err)
	}

	if uID != nil {
		u.ID = *uID
		u.ClerkID = uClerkID
		u.FirstName = uFirstName
		u.LastName = uLastName
		u.Email = uEmail
		u.ImageURL = uImageURL
		b.Author = &u
	}
	if aID != nil {
		a.ID = *aID
		if aName != nil {
			a.Name = *aName
		}
		a.Image = aImage
		a.Description = aDescription
		a.Occupation = aOccupation
		a.Position = aPosition
		if aCreatedAt != nil {
			a.CreatedAt = *aCreatedAt
		}
		if aUpdatedAt != nil {
			a.UpdatedAt = *aUpdatedAt
		}
		b.BlogAuthor = &a
	}
	if revID != nil {
		rev.ID = *revID
		if revName != nil {
			rev.Name = *revName
		}
		rev.Image = revImage
		rev.Description = revDescription
		rev.Occupation = revOccupation
		rev.SignatureQuote = revSignatureQuote
		rev.Career = revCareer
		rev.OfficeLocation = revOfficeLoc
		if revCreatedAt != nil {
			rev.CreatedAt = *revCreatedAt
		}
		if revUpdatedAt != nil {
			rev.UpdatedAt = *revUpdatedAt
		}
		b.ReviewerProfile = &rev
	}

	return &b, nil
}

// UpdateBlog updates an existing blog's content, metadata, and status.
func (r *Repository) UpdateBlog(ctx context.Context, b *models.Blog) (*models.Blog, error) {
	query := `
		UPDATE "Blog"
		SET "title" = $1, "content" = $2, "featuredImage" = $3, "featuredImageAlt" = $4, "slug" = $5,
		    "blogAuthorId" = $6, "reviewerId" = $7, "seoTitle" = $8, "seoDescription" = $9,
		    "seoKeywords" = $10, "directSummary" = $11, "structuredData" = $12, "approvedBy" = $13, "status" = $14,
		    "updatedAt" = NOW()
		WHERE "id" = $15
		RETURNING "updatedAt";
	`
	err := r.pool.QueryRow(ctx, query,
		b.Title, b.Content, b.FeaturedImage, b.FeaturedImageAlt, b.Slug,
		b.BlogAuthorID, b.ReviewerID, b.SEOTitle, b.SEODescription,
		b.SEOKeywords, b.DirectSummary, b.StructuredData, b.ApprovedBy, b.Status,
		b.ID,
	).Scan(&b.UpdatedAt)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("updating blog: %w", err)
	}
	return b, nil
}

// DeleteBlog deletes a blog and cascades to its comments and likes.
func (r *Repository) DeleteBlog(ctx context.Context, id string) error {
	query := `DELETE FROM "Blog" WHERE "id" = $1;`
	cmd, err := r.pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("deleting blog: %w", err)
	}
	if cmd.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// ToggleBlogFeatured sets the isFeatured status on a blog.
func (r *Repository) ToggleBlogFeatured(ctx context.Context, id string, isFeatured bool) (*models.Blog, error) {
	query := `
		UPDATE "Blog"
		SET "isFeatured" = $1, "updatedAt" = NOW()
		WHERE "id" = $2
		RETURNING "id", "title", "slug", "content", "status", "isFeatured", "authorId", 
		          "approvedBy", "rejectionReason", "featuredImage", "blogAuthorId", 
		          "reviewerId", "seoTitle", "seoDescription", "seoKeywords", "directSummary", 
		          "featuredImageAlt", "structuredData", "originalBlogId", 
			"createdAt", "updatedAt";
	`
	var b models.Blog
	err := r.pool.QueryRow(ctx, query, isFeatured, id).Scan(
		&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
		&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
		&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("toggling blog featured: %w", err)
	}
	return &b, nil
}

// SubmitBlog transitions a blog from DRAFT or REJECTED to PENDING_APPROVAL.
func (r *Repository) SubmitBlog(ctx context.Context, id string) (*models.Blog, error) {
	query := `
		UPDATE "Blog"
		SET "status" = 'PENDING_APPROVAL', "rejectionReason" = NULL, "updatedAt" = NOW()
		WHERE "id" = $1
		RETURNING "id", "title", "slug", "content", "status", "isFeatured", "authorId", 
		          "approvedBy", "rejectionReason", "featuredImage", "blogAuthorId", 
		          "reviewerId", "seoTitle", "seoDescription", "seoKeywords", "directSummary", 
		          "featuredImageAlt", "structuredData", "originalBlogId", 
			"createdAt", "updatedAt";
	`
	var b models.Blog
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
		&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
		&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("submitting blog: %w", err)
	}
	return &b, nil
}

// ApproveBlog marks a pending blog as PUBLISHED and records the approving user.
// ApproveBlog marks a pending blog as PUBLISHED (or merges a revision into the original published blog).
func (r *Repository) ApproveBlog(ctx context.Context, id string, approvedBy string) (*models.Blog, error) {
	current, err := r.GetBlogByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if current.OriginalBlogID != nil && *current.OriginalBlogID != "" {
		originalID := *current.OriginalBlogID
		updateQuery := `
			UPDATE "Blog"
			SET "title" = $1, "content" = $2, "featuredImage" = $3, "featuredImageAlt" = $4,
			    "blogAuthorId" = $5, "reviewerId" = $6, "seoTitle" = $7, "seoDescription" = $8,
			    "seoKeywords" = $9, "directSummary" = $10, "structuredData" = $11,
			    "approvedBy" = $12, "rejectionReason" = NULL, "updatedAt" = NOW()
			WHERE "id" = $13
			RETURNING "id", "title", "slug", "content", "status", "isFeatured", "authorId", 
			          "approvedBy", "rejectionReason", "featuredImage", "blogAuthorId", 
			          "reviewerId", "seoTitle", "seoDescription", "seoKeywords", "directSummary", 
			          "featuredImageAlt", "structuredData", "originalBlogId", 
			          "createdAt", "updatedAt";
		`
		var updatedOriginal models.Blog
		err = r.pool.QueryRow(ctx, updateQuery,
			current.Title, current.Content, current.FeaturedImage, current.FeaturedImageAlt,
			current.BlogAuthorID, current.ReviewerID, current.SEOTitle, current.SEODescription,
			current.SEOKeywords, current.DirectSummary, current.StructuredData,
			approvedBy, originalID,
		).Scan(
			&updatedOriginal.ID, &updatedOriginal.Title, &updatedOriginal.Slug, &updatedOriginal.Content,
			&updatedOriginal.Status, &updatedOriginal.IsFeatured, &updatedOriginal.AuthorID,
			&updatedOriginal.ApprovedBy, &updatedOriginal.RejectionReason, &updatedOriginal.FeaturedImage,
			&updatedOriginal.BlogAuthorID, &updatedOriginal.ReviewerID, &updatedOriginal.SEOTitle,
			&updatedOriginal.SEODescription, &updatedOriginal.SEOKeywords, &updatedOriginal.DirectSummary,
			&updatedOriginal.FeaturedImageAlt, &updatedOriginal.StructuredData, &updatedOriginal.OriginalBlogID,
			&updatedOriginal.CreatedAt, &updatedOriginal.UpdatedAt,
		)
		if err != nil {
			return nil, fmt.Errorf("merging blog revision: %w", err)
		}

		_, _ = r.pool.Exec(ctx, `DELETE FROM "Blog" WHERE "id" = $1;`, current.ID)

		return &updatedOriginal, nil
	}

	query := `
		UPDATE "Blog"
		SET "status" = 'PUBLISHED', "approvedBy" = $1, "rejectionReason" = NULL, "updatedAt" = NOW()
		WHERE "id" = $2
		RETURNING "id", "title", "slug", "content", "status", "isFeatured", "authorId", 
		          "approvedBy", "rejectionReason", "featuredImage", "blogAuthorId", 
		          "reviewerId", "seoTitle", "seoDescription", "seoKeywords", "directSummary", 
		          "featuredImageAlt", "structuredData", "originalBlogId", 
		          "createdAt", "updatedAt";
	`
	var b models.Blog
	err = r.pool.QueryRow(ctx, query, approvedBy, id).Scan(
		&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
		&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
		&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("approving blog: %w", err)
	}
	return &b, nil
}

// RejectBlog marks a blog as REJECTED with an explicit rejection reason.
func (r *Repository) RejectBlog(ctx context.Context, id string, reason string, approvedBy string) (*models.Blog, error) {
	query := `
		UPDATE "Blog"
		SET "status" = 'REJECTED', "rejectionReason" = $1, "approvedBy" = $2, "updatedAt" = NOW()
		WHERE "id" = $3
		RETURNING "id", "title", "slug", "content", "status", "isFeatured", "authorId", 
		          "approvedBy", "rejectionReason", "featuredImage", "blogAuthorId", 
		          "reviewerId", "seoTitle", "seoDescription", "seoKeywords", "directSummary", 
		          "featuredImageAlt", "structuredData", "originalBlogId", 
			"createdAt", "updatedAt";
	`
	var b models.Blog
	err := r.pool.QueryRow(ctx, query, reason, approvedBy, id).Scan(
		&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
		&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
		&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("rejecting blog: %w", err)
	}
	return &b, nil
}

// CheckSlugConflict checks if a slug is already used by another blog.
func (r *Repository) CheckSlugConflict(ctx context.Context, slug string, excludeID string) (bool, error) {
	query := `SELECT COUNT(*) FROM "Blog" WHERE "slug" = $1 AND "id" != $2;`
	var count int
	if err := r.pool.QueryRow(ctx, query, slug, excludeID).Scan(&count); err != nil {
		return false, fmt.Errorf("checking slug conflict: %w", err)
	}
	return count > 0, nil
}

// CountPublishedBlogs returns the total number of PUBLISHED blogs.
func (r *Repository) CountPublishedBlogs(ctx context.Context) (int, error) {
	query := `SELECT COUNT(*) FROM "Blog" WHERE "status" = 'PUBLISHED';`
	var count int
	if err := r.pool.QueryRow(ctx, query).Scan(&count); err != nil {
		return 0, fmt.Errorf("counting published blogs: %w", err)
	}
	return count, nil
}

// ListPublishedBlogs returns published blogs ordered by isFeatured desc, updatedAt desc with pagination.
func (r *Repository) ListPublishedBlogs(ctx context.Context, limit, offset int) ([]models.BlogWithAuthor, error) {
	query := `
		SELECT b."id", b."title", b."slug", b."content", b."status", b."isFeatured", b."authorId", 
		       b."approvedBy", b."rejectionReason", b."featuredImage", b."blogAuthorId", 
		       b."reviewerId", b."seoTitle", b."seoDescription", b."seoKeywords", b."directSummary", 
		       b."featuredImageAlt", b."structuredData", b."originalBlogId", 
		       b."createdAt", b."updatedAt",
		       u."id", u."clerkId", u."firstName", u."lastName", u."email", u."imageUrl"
		FROM "Blog" b
		LEFT JOIN "User" u ON b."authorId" = u."clerkId"
		WHERE b."status" = 'PUBLISHED'
		ORDER BY b."isFeatured" DESC, b."updatedAt" DESC
		LIMIT $1 OFFSET $2;
	`
	rows, err := r.pool.Query(ctx, query, limit, offset)
	if err != nil {
		return nil, fmt.Errorf("listing published blogs: %w", err)
	}
	defer rows.Close()

	var result []models.BlogWithAuthor
	for rows.Next() {
		var b models.BlogWithAuthor
		var u models.UserSummary
		var uID, uClerkID, uFirstName, uLastName, uEmail, uImageURL *string
		if err := rows.Scan(
			&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
			&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
			&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
			&uID, &uClerkID, &uFirstName, &uLastName, &uEmail, &uImageURL,
		); err != nil {
			return nil, fmt.Errorf("scanning published blog: %w", err)
		}
		if uID != nil {
			u.ID = *uID
			u.ClerkID = uClerkID
			u.FirstName = uFirstName
			u.LastName = uLastName
			u.Email = uEmail
			u.ImageURL = uImageURL
			b.Author = &u
		}
		result = append(result, b)
	}
	if result == nil {
		result = []models.BlogWithAuthor{}
	}
	return result, nil
}

// GetPublishedBlogBySlug queries a single published blog by slug with related author, blogAuthor, and reviewerProfile.
func (r *Repository) GetPublishedBlogBySlug(ctx context.Context, slug string) (*models.BlogDetail, error) {
	query := `
		SELECT b."id", b."title", b."slug", b."content", b."status", b."isFeatured", b."authorId", 
		       b."approvedBy", b."rejectionReason", b."featuredImage", b."blogAuthorId", 
		       b."reviewerId", b."seoTitle", b."seoDescription", b."seoKeywords", b."directSummary", 
		       b."featuredImageAlt", b."structuredData", b."originalBlogId", 
		       b."createdAt", b."updatedAt",
		       u."id", u."clerkId", u."firstName", u."lastName", u."email", u."imageUrl",
		       a."id", a."name", a."image", a."description", a."occupation", a."position", a."createdAt", a."updatedAt",
		       rev."id", rev."name", rev."image", rev."description", rev."occupation", rev."signatureQuote", rev."career", rev."officeLocation", rev."createdAt", rev."updatedAt"
		FROM "Blog" b
		LEFT JOIN "User" u ON b."authorId" = u."clerkId"
		LEFT JOIN "Author" a ON b."blogAuthorId" = a."id"
		LEFT JOIN "Reviewer" rev ON b."reviewerId" = rev."id"
		WHERE b."slug" = $1 AND b."status" = 'PUBLISHED';
	`
	var b models.BlogDetail
	var u models.UserSummary
	var uID, uClerkID, uFirstName, uLastName, uEmail, uImageURL *string
	var a models.Author
	var aID, aName, aImage, aDescription, aOccupation, aPosition *string
	var aCreatedAt, aUpdatedAt *time.Time
	var rev models.Reviewer
	var revID, revName, revImage, revDescription, revOccupation, revSignatureQuote, revOfficeLoc *string
	var revCareer []byte
	var revCreatedAt, revUpdatedAt *time.Time

	err := r.pool.QueryRow(ctx, query, slug).Scan(
		&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
		&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
		&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
		&uID, &uClerkID, &uFirstName, &uLastName, &uEmail, &uImageURL,
		&aID, &aName, &aImage, &aDescription, &aOccupation, &aPosition, &aCreatedAt, &aUpdatedAt,
		&revID, &revName, &revImage, &revDescription, &revOccupation, &revSignatureQuote, &revCareer, &revOfficeLoc, &revCreatedAt, &revUpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying published blog by slug: %w", err)
	}

	if uID != nil {
		u.ID = *uID
		u.ClerkID = uClerkID
		u.FirstName = uFirstName
		u.LastName = uLastName
		u.Email = uEmail
		u.ImageURL = uImageURL
		b.Author = &u
	}
	if aID != nil {
		a.ID = *aID
		if aName != nil {
			a.Name = *aName
		}
		a.Image = aImage
		a.Description = aDescription
		a.Occupation = aOccupation
		a.Position = aPosition
		if aCreatedAt != nil {
			a.CreatedAt = *aCreatedAt
		}
		if aUpdatedAt != nil {
			a.UpdatedAt = *aUpdatedAt
		}
		b.BlogAuthor = &a
	}
	if revID != nil {
		rev.ID = *revID
		if revName != nil {
			rev.Name = *revName
		}
		rev.Image = revImage
		rev.Description = revDescription
		rev.Occupation = revOccupation
		rev.SignatureQuote = revSignatureQuote
		rev.Career = revCareer
		rev.OfficeLocation = revOfficeLoc
		if revCreatedAt != nil {
			rev.CreatedAt = *revCreatedAt
		}
		if revUpdatedAt != nil {
			rev.UpdatedAt = *revUpdatedAt
		}
		b.ReviewerProfile = &rev
	}

	return &b, nil
}

// GetSuggestedPublishedBlogs queries recent published blogs excluding the given blog ID.
func (r *Repository) GetSuggestedPublishedBlogs(ctx context.Context, excludeID string, limit int) ([]models.BlogWithAuthor, error) {
	query := `
		SELECT b."id", b."title", b."slug", b."content", b."status", b."isFeatured", b."authorId", 
		       b."approvedBy", b."rejectionReason", b."featuredImage", b."blogAuthorId", 
		       b."reviewerId", b."seoTitle", b."seoDescription", b."seoKeywords", b."directSummary", 
		       b."featuredImageAlt", b."structuredData", b."originalBlogId", 
		       b."createdAt", b."updatedAt",
		       u."id", u."clerkId", u."firstName", u."lastName", u."email", u."imageUrl"
		FROM "Blog" b
		LEFT JOIN "User" u ON b."authorId" = u."clerkId"
		WHERE b."status" = 'PUBLISHED' AND b."id" != $1
		ORDER BY b."createdAt" DESC
		LIMIT $2;
	`
	rows, err := r.pool.Query(ctx, query, excludeID, limit)
	if err != nil {
		return nil, fmt.Errorf("querying suggested published blogs: %w", err)
	}
	defer rows.Close()

	var result []models.BlogWithAuthor
	for rows.Next() {
		var b models.BlogWithAuthor
		var u models.UserSummary
		var uID, uClerkID, uFirstName, uLastName, uEmail, uImageURL *string
		if err := rows.Scan(
			&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
			&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
			&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
			&uID, &uClerkID, &uFirstName, &uLastName, &uEmail, &uImageURL,
		); err != nil {
			return nil, fmt.Errorf("scanning suggested published blog: %w", err)
		}
		if uID != nil {
			u.ID = *uID
			u.ClerkID = uClerkID
			u.FirstName = uFirstName
			u.LastName = uLastName
			u.Email = uEmail
			u.ImageURL = uImageURL
			b.Author = &u
		}
		result = append(result, b)
	}
	if result == nil {
		result = []models.BlogWithAuthor{}
	}
	return result, nil
}

// GetMorePublishedBlogs queries recent published blogs excluding the given slice of IDs.
func (r *Repository) GetMorePublishedBlogs(ctx context.Context, excludeIDs []string, limit int) ([]models.BlogWithAuthor, error) {
	query := `
		SELECT b."id", b."title", b."slug", b."content", b."status", b."isFeatured", b."authorId", 
		       b."approvedBy", b."rejectionReason", b."featuredImage", b."blogAuthorId", 
		       b."reviewerId", b."seoTitle", b."seoDescription", b."seoKeywords", b."directSummary", 
		       b."featuredImageAlt", b."structuredData", b."originalBlogId", 
		       b."createdAt", b."updatedAt",
		       u."id", u."clerkId", u."firstName", u."lastName", u."email", u."imageUrl"
		FROM "Blog" b
		LEFT JOIN "User" u ON b."authorId" = u."clerkId"
		WHERE b."status" = 'PUBLISHED' AND NOT (b."id" = ANY($1))
		ORDER BY b."createdAt" DESC
		LIMIT $2;
	`
	rows, err := r.pool.Query(ctx, query, excludeIDs, limit)
	if err != nil {
		return nil, fmt.Errorf("querying more published blogs: %w", err)
	}
	defer rows.Close()

	var result []models.BlogWithAuthor
	for rows.Next() {
		var b models.BlogWithAuthor
		var u models.UserSummary
		var uID, uClerkID, uFirstName, uLastName, uEmail, uImageURL *string
		if err := rows.Scan(
			&b.ID, &b.Title, &b.Slug, &b.Content, &b.Status, &b.IsFeatured, &b.AuthorID,
			&b.ApprovedBy, &b.RejectionReason, &b.FeaturedImage, &b.BlogAuthorID,
			&b.ReviewerID, &b.SEOTitle, &b.SEODescription, &b.SEOKeywords, &b.DirectSummary,
		&b.FeaturedImageAlt, &b.StructuredData, &b.OriginalBlogID, &b.CreatedAt, &b.UpdatedAt,
			&uID, &uClerkID, &uFirstName, &uLastName, &uEmail, &uImageURL,
		); err != nil {
			return nil, fmt.Errorf("scanning more published blog: %w", err)
		}
		if uID != nil {
			u.ID = *uID
			u.ClerkID = uClerkID
			u.FirstName = uFirstName
			u.LastName = uLastName
			u.Email = uEmail
			u.ImageURL = uImageURL
			b.Author = &u
		}
		result = append(result, b)
	}
	if result == nil {
		result = []models.BlogWithAuthor{}
	}
	return result, nil
}

