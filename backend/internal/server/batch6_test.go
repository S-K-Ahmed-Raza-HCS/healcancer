package server_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/google/uuid"
	"healcancer/backend/internal/models"
)

func TestBatch6_Public_Blog_Reading_And_Isolation(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	superAdminClerkID := "clerk_super_b6_" + uuid.New().String()[:8]
	authorClerkID := "clerk_author_b6_" + uuid.New().String()[:8]

	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "User" ("id", "clerkId", "email", "firstName", "lastName", "role", "createdAt", "updatedAt")
		VALUES 
			(gen_random_uuid()::text, $1, $1 || '@test.local', 'Super', 'Admin', 'SUPERADMIN', NOW(), NOW()),
			(gen_random_uuid()::text, $2, $2 || '@test.local', 'Blog', 'Author', 'ADMIN', NOW(), NOW())
		ON CONFLICT DO NOTHING;
	`, superAdminClerkID, authorClerkID)
	if err != nil {
		t.Fatalf("failed to insert test users: %v", err)
	}

	superAdminToken, _ := srv.TokenManager.GenerateTokenWithClerkID("usr_super_b6", &superAdminClerkID, superAdminClerkID+"@test.local", "Super Admin", models.RoleSuperAdmin, nil)
	authorToken, _ := srv.TokenManager.GenerateTokenWithClerkID("usr_author_b6", &authorClerkID, authorClerkID+"@test.local", "Author User", models.RoleAdmin, nil)

	suffix := uuid.New().String()[:8]
	publishedTitle := "Published Cancer Breakthrough " + suffix
	draftTitle := "Draft Secret Study " + suffix

	// 1. Create a published blog (Draft -> Submit -> Approve)
	createPayload := fmt.Sprintf(`{"title":"%s","content":{"type":"doc","content":[{"type":"paragraph","text":"Published content"}]}}`, publishedTitle)
	req := httptest.NewRequest(http.MethodPost, "/api/blogs", bytes.NewBufferString(createPayload))
	req.Header.Set("Authorization", "Bearer "+authorToken)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 creating blog, got %d: %s", rr.Code, rr.Body.String())
	}
	var pubBlog models.Blog
	_ = json.Unmarshal(rr.Body.Bytes(), &pubBlog)

	// Submit
	req = httptest.NewRequest(http.MethodPut, "/api/blogs/"+pubBlog.ID+"/submit", nil)
	req.Header.Set("Authorization", "Bearer "+authorToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 submitting blog, got %d", rr.Code)
	}

	// Approve -> Becomes PUBLISHED
	req = httptest.NewRequest(http.MethodPut, "/api/blogs/"+pubBlog.ID+"/approve", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 approving blog, got %d", rr.Code)
	}

	// 2. Create a DRAFT blog (never submitted/approved)
	draftPayload := fmt.Sprintf(`{"title":"%s","content":{"type":"doc","content":[{"type":"paragraph","text":"Confidential draft"}]}}`, draftTitle)
	req = httptest.NewRequest(http.MethodPost, "/api/blogs", bytes.NewBufferString(draftPayload))
	req.Header.Set("Authorization", "Bearer "+authorToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 creating draft blog, got %d", rr.Code)
	}
	var draftBlog models.Blog
	_ = json.Unmarshal(rr.Body.Bytes(), &draftBlog)

	// =====================================================================
	// Test Public List GET /api/blogs/public
	// =====================================================================
	req = httptest.NewRequest(http.MethodGet, "/api/blogs/public?page=1", nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for /api/blogs/public, got %d: %s", rr.Code, rr.Body.String())
	}

	var pubList struct {
		TotalCount     int                     `json:"totalCount"`
		TotalPages     int                     `json:"totalPages"`
		Page           int                     `json:"page"`
		FeaturedBlogs  []models.BlogWithAuthor `json:"featuredBlogs"`
		RemainingBlogs []models.BlogWithAuthor `json:"remainingBlogs"`
		Blogs          []models.BlogWithAuthor `json:"blogs"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &pubList); err != nil {
		t.Fatalf("failed to decode /api/blogs/public response: %v", err)
	}

	if pubList.TotalCount <= 0 {
		t.Errorf("expected positive totalCount, got %d", pubList.TotalCount)
	}

	// Verify published post is present in list
	foundPub := false
	for _, b := range pubList.Blogs {
		if b.ID == pubBlog.ID {
			foundPub = true
		}
		if b.ID == draftBlog.ID {
			t.Errorf("SECURITY LEAK: draft blog %s found in public /api/blogs/public list", draftBlog.ID)
		}
	}
	if !foundPub {
		t.Errorf("expected published blog %s in /api/blogs/public", pubBlog.ID)
	}

	// =====================================================================
	// Test Public Slug GET /api/blogs/slug/{slug}
	// =====================================================================
	// 1. Published post slug -> 200 OK
	req = httptest.NewRequest(http.MethodGet, "/api/blogs/slug/"+pubBlog.Slug, nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for /api/blogs/slug/%s, got %d: %s", pubBlog.Slug, rr.Code, rr.Body.String())
	}

	var slugRes struct {
		Blog           models.BlogDetail       `json:"blog"`
		SuggestedBlogs []models.BlogWithAuthor `json:"suggestedBlogs"`
		MoreBlogs      []models.BlogWithAuthor `json:"moreBlogs"`
	}
	if err := json.Unmarshal(rr.Body.Bytes(), &slugRes); err != nil {
		t.Fatalf("failed to decode /api/blogs/slug response: %v", err)
	}
	if slugRes.Blog.ID != pubBlog.ID {
		t.Errorf("expected blog ID %s, got %s", pubBlog.ID, slugRes.Blog.ID)
	}

	// 2. Draft post slug -> 404 Not Found (Public isolation)
	req = httptest.NewRequest(http.MethodGet, "/api/blogs/slug/"+draftBlog.Slug, nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNotFound {
		t.Errorf("SECURITY LEAK: expected 404 for draft blog slug, got %d: %s", rr.Code, rr.Body.String())
	}

	// 3. Non-existent slug -> 404 Not Found
	req = httptest.NewRequest(http.MethodGet, "/api/blogs/slug/non-existent-slug-xyz-123", nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNotFound {
		t.Errorf("expected 404 for non-existent slug, got %d", rr.Code)
	}

	// Clean up test fixtures
	_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Blog" WHERE "id" IN ($1, $2);`, pubBlog.ID, draftBlog.ID)
	_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "User" WHERE "clerkId" IN ($1, $2);`, superAdminClerkID, authorClerkID)
}
