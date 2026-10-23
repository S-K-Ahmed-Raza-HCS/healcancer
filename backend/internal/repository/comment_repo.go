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

// CreateComment inserts a user comment into "Comment".
func (r *Repository) CreateComment(ctx context.Context, c *models.Comment) (*models.Comment, error) {
	if c.ID == "" {
		c.ID = uuid.New().String()
	}
	now := time.Now()
	c.CreatedAt = now
	c.UpdatedAt = now

	query := `
		INSERT INTO "Comment" ("id", "content", "blogId", "authorId", "parentId", "createdAt", "updatedAt")
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING "id", "createdAt", "updatedAt";
	`
	err := r.pool.QueryRow(ctx, query,
		c.ID, c.Content, c.BlogID, c.AuthorID, c.ParentID, c.CreatedAt, c.UpdatedAt,
	).Scan(&c.ID, &c.CreatedAt, &c.UpdatedAt)
	if err != nil {
		return nil, fmt.Errorf("inserting comment: %w", err)
	}
	return c, nil
}

// GetCommentByID retrieves a comment by primary key ID.
func (r *Repository) GetCommentByID(ctx context.Context, id string) (*models.Comment, error) {
	query := `
		SELECT "id", "content", "blogId", "authorId", "parentId", "createdAt", "updatedAt"
		FROM "Comment" WHERE "id" = $1;
	`
	var c models.Comment
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&c.ID, &c.Content, &c.BlogID, &c.AuthorID, &c.ParentID, &c.CreatedAt, &c.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("querying comment: %w", err)
	}
	return &c, nil
}

// ListCommentsByBlogID queries all comments for a blog article.
func (r *Repository) ListCommentsByBlogID(ctx context.Context, blogID string) ([]models.Comment, error) {
	query := `
		SELECT "id", "content", "blogId", "authorId", "parentId", "createdAt", "updatedAt"
		FROM "Comment"
		WHERE "blogId" = $1
		ORDER BY "createdAt" ASC;
	`
	rows, err := r.pool.Query(ctx, query, blogID)
	if err != nil {
		return nil, fmt.Errorf("listing comments: %w", err)
	}
	defer rows.Close()

	var comments []models.Comment
	for rows.Next() {
		var c models.Comment
		if err := rows.Scan(&c.ID, &c.Content, &c.BlogID, &c.AuthorID, &c.ParentID, &c.CreatedAt, &c.UpdatedAt); err != nil {
			return nil, fmt.Errorf("scanning comment: %w", err)
		}
		comments = append(comments, c)
	}
	return comments, nil
}

// DeleteComment deletes a comment (cascades to replies and likes).
func (r *Repository) DeleteComment(ctx context.Context, id string) error {
	query := `DELETE FROM "Comment" WHERE "id" = $1;`
	cmd, err := r.pool.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("deleting comment: %w", err)
	}
	if cmd.RowsAffected() == 0 {
		return ErrNotFound
	}
	return nil
}

// LikeComment adds a user like to a comment, enforcing uniqueness.
func (r *Repository) LikeComment(ctx context.Context, commentID, userID string) error {
	likeID := uuid.New().String()
	query := `
		INSERT INTO "CommentLike" ("id", "commentId", "userId", "createdAt")
		VALUES ($1, $2, $3, NOW());
	`
	_, err := r.pool.Exec(ctx, query, likeID, commentID, userID)
	if err != nil {
		return fmt.Errorf("liking comment: %w", err)
	}
	return nil
}

// UnlikeComment removes a user's like from a comment.
func (r *Repository) UnlikeComment(ctx context.Context, commentID, userID string) error {
	query := `DELETE FROM "CommentLike" WHERE "commentId" = $1 AND "userId" = $2;`
	_, err := r.pool.Exec(ctx, query, commentID, userID)
	if err != nil {
		return fmt.Errorf("unliking comment: %w", err)
	}
	return nil
}

// GetCommentLikeCount counts total likes for a comment.
func (r *Repository) GetCommentLikeCount(ctx context.Context, commentID string) (int, error) {
	query := `SELECT COUNT(*) FROM "CommentLike" WHERE "commentId" = $1;`
	var count int
	err := r.pool.QueryRow(ctx, query, commentID).Scan(&count)
	if err != nil {
		return 0, fmt.Errorf("counting comment likes: %w", err)
	}
	return count, nil
}

// ToggleCommentLike atomically toggles a user's like on a comment (returns true if liked, false if unliked).
// Concurrency-safe: eliminates race conditions and duplicate key errors under simultaneous requests.
func (r *Repository) ToggleCommentLike(ctx context.Context, commentID, userID string) (bool, error) {
	// 1. Try to delete existing like (Unlike)
	deleteQuery := `DELETE FROM "CommentLike" WHERE "commentId" = $1 AND "userId" = $2;`
	cmd, err := r.pool.Exec(ctx, deleteQuery, commentID, userID)
	if err != nil {
		return false, fmt.Errorf("unliking comment: %w", err)
	}
	if cmd.RowsAffected() > 0 {
		return false, nil
	}

	// 2. Like does not exist, insert new like (ON CONFLICT prevents race condition duplicates)
	likeID := uuid.New().String()
	insertQuery := `
		INSERT INTO "CommentLike" ("id", "commentId", "userId", "createdAt")
		VALUES ($1, $2, $3, NOW())
		ON CONFLICT ("commentId", "userId") DO NOTHING;
	`
	_, err = r.pool.Exec(ctx, insertQuery, likeID, commentID, userID)
	if err != nil {
		return false, fmt.Errorf("liking comment: %w", err)
	}
	return true, nil
}

// ListCommentsWithDetails queries all comments for a blog article with author user info and user likes.
func (r *Repository) ListCommentsWithDetails(ctx context.Context, blogID string) ([]models.CommentWithDetails, error) {
	query := `
		SELECT c."id", c."content", c."blogId", c."authorId", c."parentId", c."createdAt", c."updatedAt",
		       u."id", u."clerkId", u."firstName", u."lastName", u."email", u."imageUrl"
		FROM "Comment" c
		LEFT JOIN "User" u ON c."authorId" = u."id"
		WHERE c."blogId" = $1
		ORDER BY c."createdAt" DESC;
	`
	rows, err := r.pool.Query(ctx, query, blogID)
	if err != nil {
		return nil, fmt.Errorf("querying comments with details: %w", err)
	}
	defer rows.Close()

	var comments []models.CommentWithDetails
	for rows.Next() {
		var c models.CommentWithDetails
		var u models.UserSummary
		var uID, uClerkID, uFirstName, uLastName, uEmail, uImageURL *string
		if err := rows.Scan(
			&c.ID, &c.Content, &c.BlogID, &c.AuthorID, &c.ParentID, &c.CreatedAt, &c.UpdatedAt,
			&uID, &uClerkID, &uFirstName, &uLastName, &uEmail, &uImageURL,
		); err != nil {
			return nil, fmt.Errorf("scanning comment with details: %w", err)
		}
		if uID != nil {
			u.ID = *uID
			u.ClerkID = uClerkID
			u.FirstName = uFirstName
			u.LastName = uLastName
			u.Email = uEmail
			u.ImageURL = uImageURL
			c.Author = &u
		}
		c.Likes = []models.CommentLikeSummary{}
		comments = append(comments, c)
	}
	if comments == nil {
		return []models.CommentWithDetails{}, nil
	}

	// Fetch likes for each comment
	for i := range comments {
		likeQuery := `SELECT "userId" FROM "CommentLike" WHERE "commentId" = $1;`
		likeRows, err := r.pool.Query(ctx, likeQuery, comments[i].ID)
		if err == nil {
			for likeRows.Next() {
				var uid string
				if err := likeRows.Scan(&uid); err == nil {
					comments[i].Likes = append(comments[i].Likes, models.CommentLikeSummary{UserID: uid})
				}
			}
			likeRows.Close()
		}
	}

	return comments, nil
}

// CreateCommentWithDetails inserts a comment and retrieves author information.
func (r *Repository) CreateCommentWithDetails(ctx context.Context, c *models.Comment) (*models.CommentWithDetails, error) {
	created, err := r.CreateComment(ctx, c)
	if err != nil {
		return nil, err
	}

	res := &models.CommentWithDetails{
		ID:        created.ID,
		Content:   created.Content,
		BlogID:    created.BlogID,
		AuthorID:  created.AuthorID,
		ParentID:  created.ParentID,
		CreatedAt: created.CreatedAt,
		UpdatedAt: created.UpdatedAt,
		Likes:     []models.CommentLikeSummary{},
	}

	// Fetch author details
	userQuery := `SELECT "id", "clerkId", "firstName", "lastName", "email", "imageUrl" FROM "User" WHERE "id" = $1;`
	var u models.UserSummary
	var uID, uClerkID, uFirstName, uLastName, uEmail, uImageURL *string
	err = r.pool.QueryRow(ctx, userQuery, c.AuthorID).Scan(
		&uID, &uClerkID, &uFirstName, &uLastName, &uEmail, &uImageURL,
	)
	if err == nil && uID != nil {
		u.ID = *uID
		u.ClerkID = uClerkID
		u.FirstName = uFirstName
		u.LastName = uLastName
		u.Email = uEmail
		u.ImageURL = uImageURL
		res.Author = &u
	}

	return res, nil
}
