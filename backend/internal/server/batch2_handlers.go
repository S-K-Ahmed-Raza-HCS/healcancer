package server

import (
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"healcancer/backend/internal/auth"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/repository"
)

var nonAlphaNumRegex = regexp.MustCompile(`[^a-z0-9]+`)
var edgeHyphensRegex = regexp.MustCompile(`(^-|-$)+`)

func slugify(title string) string {
	s := strings.ToLower(title)
	s = nonAlphaNumRegex.ReplaceAllString(s, "-")
	s = edgeHyphensRegex.ReplaceAllString(s, "")
	return s
}

// getActorID returns the Clerk ID if available (for Blog.authorId parity) or the User UUID.
func getActorID(claims *auth.UserClaims) string {
	if claims == nil {
		return ""
	}
	if claims.ClerkID != nil && *claims.ClerkID != "" {
		return *claims.ClerkID
	}
	return claims.UserID
}

// handleBlogsList handles GET /api/blogs (requires authentication, returns caller's blogs).
func (s *Server) handleBlogsList(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	authorID := getActorID(claims)
	blogs, err := s.Repo.ListBlogsByAuthor(r.Context(), authorID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, blogs)
}

// handleBlogCreate handles POST /api/blogs (ADMIN or SUPERADMIN).
// handleBlogCreate handles POST /api/blogs (ADMIN or SUPERADMIN).
func (s *Server) handleBlogCreate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	if claims.Role != models.RoleAdmin && claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	var req struct {
		Title            string          `json:"title"`
		Slug             *string         `json:"slug"`
		Content          json.RawMessage `json:"content"`
		FeaturedImage    *string         `json:"featuredImage"`
		FeaturedImageAlt *string         `json:"featuredImageAlt"`
		BlogAuthorID     *string         `json:"blogAuthorId"`
		ReviewerID       *string         `json:"reviewerId"`
		SEOTitle         *string         `json:"seoTitle"`
		SEODescription   *string         `json:"seoDescription"`
		SEOKeywords      *string         `json:"seoKeywords"`
		DirectSummary    *string         `json:"directSummary"`
		StructuredData   *string         `json:"structuredData"`
		ApprovedBy       *string         `json:"approvedBy"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if strings.TrimSpace(req.Title) == "" {
		writeError(w, http.StatusBadRequest, "Title is required")
		return
	}

	slug := ""
	if req.Slug != nil && strings.TrimSpace(*req.Slug) != "" {
		slug = slugify(*req.Slug)
	} else {
		slug = slugify(req.Title)
	}

	hasConflict, err := s.Repo.CheckSlugConflict(r.Context(), slug, "")
	if err == nil && hasConflict {
		slug = fmt.Sprintf("%s-%d", slug, time.Now().UnixMilli())
	}

	content := req.Content
	if len(content) == 0 {
		content = json.RawMessage(`{}`)
	}

	blog := &models.Blog{
		ID:               uuid.New().String(),
		Title:            req.Title,
		Slug:             slug,
		Content:          content,
		Status:           models.BlogDraft,
		IsFeatured:       false,
		AuthorID:         getActorID(claims),
		FeaturedImage:    req.FeaturedImage,
		FeaturedImageAlt: req.FeaturedImageAlt,
		BlogAuthorID:     req.BlogAuthorID,
		ReviewerID:       req.ReviewerID,
		SEOTitle:         req.SEOTitle,
		SEODescription:   req.SEODescription,
		SEOKeywords:      req.SEOKeywords,
		DirectSummary:    req.DirectSummary,
		StructuredData:   req.StructuredData,
		ApprovedBy:       req.ApprovedBy,
	}

	created, err := s.Repo.CreateBlog(r.Context(), blog)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, created)
}

// handleBlogsAdminList handles GET /api/blogs/admin (SUPERADMIN only).
func (s *Server) handleBlogsAdminList(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	if claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	statusParam := r.URL.Query().Get("status")
	var statuses []models.BlogStatus
	if statusParam != "" {
		for _, part := range strings.Split(statusParam, ",") {
			trimmed := strings.TrimSpace(part)
			if trimmed != "" {
				statuses = append(statuses, models.BlogStatus(trimmed))
			}
		}
	}

	blogs, err := s.Repo.ListBlogsAdmin(r.Context(), statuses)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, blogs)
}

// handleBlogsPendingList handles GET /api/blogs/pending (SUPERADMIN only).
func (s *Server) handleBlogsPendingList(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	if claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	blogs, err := s.Repo.ListBlogsPending(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, blogs)
}

// handleBlogGet handles GET /api/blogs/{id} (Public by ID).
func (s *Server) handleBlogGet(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "blog id is required")
		return
	}

	blog, err := s.Repo.GetBlogDetailByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Blog not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, blog)
}

// handlePublicBlogsList handles GET /api/blogs/public (Public).
func (s *Server) handlePublicBlogsList(w http.ResponseWriter, r *http.Request) {
	page := 1
	if pStr := r.URL.Query().Get("page"); pStr != "" {
		if p, err := strconv.Atoi(pStr); err == nil && p > 0 {
			page = p
		}
	}

	featuredLimit := 5
	remainingLimit := 5
	if lStr := r.URL.Query().Get("limit"); lStr != "" {
		if l, err := strconv.Atoi(lStr); err == nil && l > 0 {
			remainingLimit = l
		}
	}

	totalCount, err := s.Repo.CountPublishedBlogs(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	var featuredBlogs []models.BlogWithAuthor
	var remainingBlogs []models.BlogWithAuthor
	var blogs []models.BlogWithAuthor

	if page == 1 {
		blogs, err = s.Repo.ListPublishedBlogs(r.Context(), featuredLimit+remainingLimit, 0)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "Internal Error")
			return
		}
		if len(blogs) > featuredLimit {
			featuredBlogs = blogs[:featuredLimit]
			remainingBlogs = blogs[featuredLimit:]
		} else {
			featuredBlogs = blogs
			remainingBlogs = []models.BlogWithAuthor{}
		}
	} else {
		skip := featuredLimit + (page-1)*remainingLimit
		remainingBlogs, err = s.Repo.ListPublishedBlogs(r.Context(), remainingLimit, skip)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "Internal Error")
			return
		}
		blogs = remainingBlogs
		featuredBlogs = []models.BlogWithAuthor{}
	}

	totalPages := 1
	if totalCount > featuredLimit+remainingLimit {
		overflow := totalCount - (featuredLimit + remainingLimit)
		totalPages = 1 + int(math.Ceil(float64(overflow)/float64(remainingLimit)))
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"totalCount":     totalCount,
		"totalPages":     totalPages,
		"page":           page,
		"featuredBlogs":  featuredBlogs,
		"remainingBlogs": remainingBlogs,
		"blogs":          blogs,
	})
}

// handlePublicBlogBySlug handles GET /api/blogs/slug/{slug} (Public).
func (s *Server) handlePublicBlogBySlug(w http.ResponseWriter, r *http.Request) {
	slug := chi.URLParam(r, "slug")
	if slug == "" {
		writeError(w, http.StatusBadRequest, "slug is required")
		return
	}

	blog, err := s.Repo.GetPublishedBlogBySlug(r.Context(), slug)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Blog not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	suggested, _ := s.Repo.GetSuggestedPublishedBlogs(r.Context(), blog.ID, 3)
	if suggested == nil {
		suggested = []models.BlogWithAuthor{}
	}

	excludeIDs := []string{blog.ID}
	for _, sb := range suggested {
		excludeIDs = append(excludeIDs, sb.ID)
	}

	more, _ := s.Repo.GetMorePublishedBlogs(r.Context(), excludeIDs, 3)
	if more == nil {
		more = []models.BlogWithAuthor{}
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"blog":           blog,
		"suggestedBlogs": suggested,
		"moreBlogs":      more,
	})
}

// handleBlogUpdate handles PUT /api/blogs/{id} (Author or Superadmin).
// handleBlogUpdate handles PUT /api/blogs/{id} (Author or Superadmin).
func (s *Server) handleBlogUpdate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "blog id is required")
		return
	}

	existing, err := s.Repo.GetBlogByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Blog not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	actorID := getActorID(claims)
	isSuperAdmin := claims.Role == models.RoleSuperAdmin

	if existing.AuthorID != actorID && !isSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	var req struct {
		Title            string          `json:"title"`
		Slug             *string         `json:"slug"`
		Content          json.RawMessage `json:"content"`
		FeaturedImage    *string         `json:"featuredImage"`
		FeaturedImageAlt *string         `json:"featuredImageAlt"`
		BlogAuthorID     *string         `json:"blogAuthorId"`
		ReviewerID       *string         `json:"reviewerId"`
		SEOTitle         *string         `json:"seoTitle"`
		SEODescription   *string         `json:"seoDescription"`
		SEOKeywords      *string         `json:"seoKeywords"`
		DirectSummary    *string         `json:"directSummary"`
		StructuredData   *string         `json:"structuredData"`
		ApprovedBy       *string         `json:"approvedBy"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	// If non-superadmin tries to edit a published blog, create a pending approval revision!
	if !isSuperAdmin && existing.Status == models.BlogPublished {
		revSlug := fmt.Sprintf("%s-rev-%d", existing.Slug, time.Now().Unix())
		content := req.Content
		if len(content) == 0 {
			content = existing.Content
		}
		title := req.Title
		if title == "" {
			title = existing.Title
		}
		revision := &models.Blog{
			ID:               uuid.New().String(),
			Title:            title,
			Slug:             revSlug,
			Content:          content,
			Status:           models.BlogPendingApproval,
			IsFeatured:       false,
			AuthorID:         actorID,
			FeaturedImage:    req.FeaturedImage,
			FeaturedImageAlt: req.FeaturedImageAlt,
			BlogAuthorID:     req.BlogAuthorID,
			ReviewerID:       req.ReviewerID,
			SEOTitle:         req.SEOTitle,
			SEODescription:   req.SEODescription,
			SEOKeywords:      req.SEOKeywords,
			DirectSummary:    req.DirectSummary,
			StructuredData:   req.StructuredData,
			OriginalBlogID:   &existing.ID,
		}
		createdRev, err := s.Repo.CreateBlog(r.Context(), revision)
		if err != nil {
			writeError(w, http.StatusInternalServerError, "Internal Error")
			return
		}
		writeJSON(w, http.StatusOK, createdRev)
		return
	}

	if !isSuperAdmin && (existing.Status != models.BlogDraft && existing.Status != models.BlogRejected) {
		writeError(w, http.StatusBadRequest, "Cannot edit blog unless it is Draft or Rejected")
		return
	}

	slug := existing.Slug
	if req.Slug != nil && strings.TrimSpace(*req.Slug) != "" {
		slug = slugify(*req.Slug)
	} else if req.Title != "" && req.Title != existing.Title {
		slug = slugify(req.Title)
		hasConflict, err := s.Repo.CheckSlugConflict(r.Context(), slug, existing.ID)
		if err == nil && hasConflict {
			slug = fmt.Sprintf("%s-%d", slug, time.Now().UnixMilli())
		}
	}

	newStatus := existing.Status
	if !isSuperAdmin {
		newStatus = models.BlogDraft
	}

	content := req.Content
	if len(content) == 0 {
		content = existing.Content
	}

	title := req.Title
	if title == "" {
		title = existing.Title
	}

	blogToUpdate := &models.Blog{
		ID:               existing.ID,
		Title:            title,
		Slug:             slug,
		Content:          content,
		Status:           newStatus,
		FeaturedImage:    req.FeaturedImage,
		FeaturedImageAlt: req.FeaturedImageAlt,
		BlogAuthorID:     req.BlogAuthorID,
		ReviewerID:       req.ReviewerID,
		SEOTitle:         req.SEOTitle,
		SEODescription:   req.SEODescription,
		SEOKeywords:      req.SEOKeywords,
		DirectSummary:    req.DirectSummary,
		StructuredData:   req.StructuredData,
		ApprovedBy:       req.ApprovedBy,
	}

	updated, err := s.Repo.UpdateBlog(r.Context(), blogToUpdate)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, updated)
}

// handleBlogDelete handles DELETE /api/blogs/{id} (Author or Superadmin).
func (s *Server) handleBlogDelete(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "blog id is required")
		return
	}

	existing, err := s.Repo.GetBlogByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Blog not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	actorID := getActorID(claims)
	isSuperAdmin := claims.Role == models.RoleSuperAdmin

	if existing.AuthorID != actorID && !isSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	if err := s.Repo.DeleteBlog(r.Context(), id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Blog not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// handleBlogApprove handles PUT/POST /api/blogs/{id}/approve (SUPERADMIN only).
// handleBlogApprove handles PUT/POST /api/blogs/{id}/approve (SUPERADMIN or ADMIN).
func (s *Server) handleBlogApprove(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	if claims.Role != models.RoleSuperAdmin && claims.Role != models.RoleAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "blog id is required")
		return
	}

	existing, err := s.Repo.GetBlogByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Blog not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	if existing.Status != models.BlogPendingApproval && existing.Status != models.BlogDraft {
		writeError(w, http.StatusBadRequest, "Blog is not pending approval")
		return
	}

	approverID := getActorID(claims)
	approved, err := s.Repo.ApproveBlog(r.Context(), id, approverID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, approved)
}

// handleBlogFeature handles PUT/POST /api/blogs/{id}/feature (SUPERADMIN only).
func (s *Server) handleBlogFeature(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	if claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "blog id is required")
		return
	}

	var req struct {
		IsFeatured bool `json:"isFeatured"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	updated, err := s.Repo.ToggleBlogFeatured(r.Context(), id, req.IsFeatured)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Blog not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, updated)
}

// handleBlogReject handles PUT/POST /api/blogs/{id}/reject (SUPERADMIN only).
func (s *Server) handleBlogReject(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	if claims.Role != models.RoleSuperAdmin {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "blog id is required")
		return
	}

	var req struct {
		Reason string `json:"reason"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid request body")
		return
	}

	if strings.TrimSpace(req.Reason) == "" {
		writeError(w, http.StatusBadRequest, "Rejection reason is required")
		return
	}

	approverID := getActorID(claims)
	updated, err := s.Repo.RejectBlog(r.Context(), id, req.Reason, approverID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Blog not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, updated)
}

// handleBlogSubmit handles PUT/POST /api/blogs/{id}/submit (Author only).
func (s *Server) handleBlogSubmit(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeError(w, http.StatusUnauthorized, "Unauthorized")
		return
	}

	id := chi.URLParam(r, "id")
	if id == "" {
		writeError(w, http.StatusBadRequest, "blog id is required")
		return
	}

	existing, err := s.Repo.GetBlogByID(r.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			writeError(w, http.StatusNotFound, "Blog not found")
			return
		}
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	actorID := getActorID(claims)
	if existing.AuthorID != actorID {
		writeError(w, http.StatusForbidden, "Forbidden")
		return
	}

	if existing.Status != models.BlogDraft && existing.Status != models.BlogRejected {
		writeError(w, http.StatusBadRequest, "Blog is not in Draft or Rejected state")
		return
	}

	updated, err := s.Repo.SubmitBlog(r.Context(), id)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Internal Error")
		return
	}

	writeJSON(w, http.StatusOK, updated)
}

// handleCommentsList handles GET /api/comments?blogId=... (Public).
func (s *Server) handleCommentsList(w http.ResponseWriter, r *http.Request) {
	blogID := r.URL.Query().Get("blogId")
	if strings.TrimSpace(blogID) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing blogId"})
		return
	}

	comments, err := s.Repo.ListCommentsWithDetails(r.Context(), blogID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to fetch comments"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"comments": comments})
}

// handleCommentCreate handles POST /api/comments (Authenticated).
func (s *Server) handleCommentCreate(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	var req struct {
		BlogID   string  `json:"blogId"`
		Content  string  `json:"content"`
		ParentID *string `json:"parentId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request body"})
		return
	}

	if strings.TrimSpace(req.BlogID) == "" || strings.TrimSpace(req.Content) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing required fields"})
		return
	}

	comment := &models.Comment{
		ID:       uuid.New().String(),
		BlogID:   req.BlogID,
		Content:  req.Content,
		AuthorID: claims.UserID,
		ParentID: req.ParentID,
	}

	created, err := s.Repo.CreateCommentWithDetails(r.Context(), comment)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to create comment"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"comment": created})
}

// handleCommentLikeToggle handles POST /api/comments/like (Authenticated).
func (s *Server) handleCommentLikeToggle(w http.ResponseWriter, r *http.Request) {
	claims := auth.GetUserFromContext(r.Context())
	if claims == nil {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "Unauthorized"})
		return
	}

	var req struct {
		CommentID string `json:"commentId"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request body"})
		return
	}

	if strings.TrimSpace(req.CommentID) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Missing commentId"})
		return
	}

	liked, err := s.Repo.ToggleCommentLike(r.Context(), req.CommentID, claims.UserID)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Failed to toggle like"})
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{"liked": liked})
}
