package server_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"

	"github.com/google/uuid"
	"healcancer/backend/internal/models"
)

func TestBatch2_Blog_Lifecycle_And_RBAC(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	superAdminClerkID := "clerk_super_" + uuid.New().String()[:8]
	adminClerkID := "clerk_admin_" + uuid.New().String()[:8]
	userClerkID := "clerk_user_" + uuid.New().String()[:8]

	// Ensure users exist in "User" table for FK constraints
	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "User" ("id", "clerkId", "email", "firstName", "lastName", "role", "createdAt", "updatedAt")
		VALUES 
			(gen_random_uuid()::text, $1, $1 || '@test.local', 'Super', 'Admin', 'SUPERADMIN', NOW(), NOW()),
			(gen_random_uuid()::text, $2, $2 || '@test.local', 'General', 'Admin', 'ADMIN', NOW(), NOW()),
			(gen_random_uuid()::text, $3, $3 || '@test.local', 'Regular', 'User', 'USER', NOW(), NOW())
		ON CONFLICT DO NOTHING;
	`, superAdminClerkID, adminClerkID, userClerkID)
	if err != nil {
		t.Fatalf("failed to insert test users: %v", err)
	}

	superAdminToken, _ := srv.TokenManager.GenerateTokenWithClerkID("usr_super", &superAdminClerkID, superAdminClerkID+"@test.local", "Super Admin", models.RoleSuperAdmin, nil)
	adminToken, _ := srv.TokenManager.GenerateTokenWithClerkID("usr_admin", &adminClerkID, adminClerkID+"@test.local", "General Admin", models.RoleAdmin, nil)
	userToken, _ := srv.TokenManager.GenerateTokenWithClerkID("usr_user", &userClerkID, userClerkID+"@test.local", "Regular User", models.RoleUser, nil)

	// 1. POST /api/blogs as regular User -> 403 Forbidden
	req := httptest.NewRequest(http.MethodPost, "/api/blogs", bytes.NewBufferString(`{"title":"Forbidden Post"}`))
	req.Header.Set("Authorization", "Bearer "+userToken)
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for user creating blog, got %d", rr.Code)
	}

	// 2. POST /api/blogs with missing title -> 400 Bad Request
	req = httptest.NewRequest(http.MethodPost, "/api/blogs", bytes.NewBufferString(`{"title":""}`))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty blog title, got %d", rr.Code)
	}

	// 3. POST /api/blogs as Admin -> 200 OK (Creates Blog in DRAFT)
	tag := uuid.New().String()[:8]
	blogTitle := "Understanding Cancer Immunotherapy " + tag
	createPayload := fmt.Sprintf(`{
		"title": "%s",
		"content": {"type": "doc", "text": "Comprehensive analysis of modern immunotherapy."},
		"seoTitle": "Immunotherapy Guide",
		"seoDescription": "A complete guide to immunotherapy treatments."
	}`, blogTitle)

	req = httptest.NewRequest(http.MethodPost, "/api/blogs", bytes.NewBufferString(createPayload))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for blog creation, got %d: %s", rr.Code, rr.Body.String())
	}

	var createdBlog models.Blog
	_ = json.Unmarshal(rr.Body.Bytes(), &createdBlog)
	if createdBlog.ID == "" || createdBlog.Status != models.BlogDraft {
		t.Fatalf("unexpected created blog: %+v", createdBlog)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Blog" WHERE "id" = $1`, createdBlog.ID)
	})

	// 4. Duplicate Slug Check: Create another blog with identical title -> slug must be de-duplicated
	req = httptest.NewRequest(http.MethodPost, "/api/blogs", bytes.NewBufferString(createPayload))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for duplicate title blog creation, got %d", rr.Code)
	}
	var dupBlog models.Blog
	_ = json.Unmarshal(rr.Body.Bytes(), &dupBlog)
	if dupBlog.Slug == createdBlog.Slug {
		t.Errorf("expected de-duplicated slug, got identical slug %s", dupBlog.Slug)
	}
	_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Blog" WHERE "id" = $1`, dupBlog.ID)

	// 5. GET /api/blogs (Author list) -> 200 OK
	req = httptest.NewRequest(http.MethodGet, "/api/blogs", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for /api/blogs, got %d", rr.Code)
	}

	// 6. GET /api/blogs/{id} (Public) -> 200 OK
	req = httptest.NewRequest(http.MethodGet, "/api/blogs/"+createdBlog.ID, nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for public blog detail get, got %d", rr.Code)
	}

	var detail models.BlogDetail
	_ = json.Unmarshal(rr.Body.Bytes(), &detail)
	if detail.ID != createdBlog.ID || detail.Title != createdBlog.Title {
		t.Errorf("unexpected blog detail: %+v", detail)
	}

	// 7. PUT /api/blogs/{id}/submit by Author -> 200 OK (Transitions to PENDING_APPROVAL)
	req = httptest.NewRequest(http.MethodPut, "/api/blogs/"+createdBlog.ID+"/submit", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for blog submit, got %d: %s", rr.Code, rr.Body.String())
	}

	// 8. Re-submitting already pending blog -> 400 Bad Request
	req = httptest.NewRequest(http.MethodPut, "/api/blogs/"+createdBlog.ID+"/submit", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 when submitting non-draft blog, got %d", rr.Code)
	}

	// 9. GET /api/blogs/pending as Admin -> 403 Forbidden (Only SuperAdmin allowed)
	req = httptest.NewRequest(http.MethodGet, "/api/blogs/pending", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for Admin accessing pending blogs, got %d", rr.Code)
	}

	// 10. GET /api/blogs/pending as SuperAdmin -> 200 OK
	req = httptest.NewRequest(http.MethodGet, "/api/blogs/pending", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for SuperAdmin accessing pending blogs, got %d", rr.Code)
	}

	// 11. PUT /api/blogs/{id}/reject with missing reason -> 400 Bad Request
	req = httptest.NewRequest(http.MethodPut, "/api/blogs/"+createdBlog.ID+"/reject", bytes.NewBufferString(`{"reason":""}`))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for reject without reason, got %d", rr.Code)
	}

	// 12. PUT /api/blogs/{id}/reject as SuperAdmin with valid reason -> 200 OK
	rejectPayload := `{"reason":"Please elaborate on adverse side effects."}`
	req = httptest.NewRequest(http.MethodPut, "/api/blogs/"+createdBlog.ID+"/reject", bytes.NewBufferString(rejectPayload))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for rejecting blog, got %d: %s", rr.Code, rr.Body.String())
	}

	// 13. Re-submit rejected blog by Author -> 200 OK
	req = httptest.NewRequest(http.MethodPut, "/api/blogs/"+createdBlog.ID+"/submit", nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for re-submitting rejected blog, got %d", rr.Code)
	}

	// 14. PUT /api/blogs/{id}/approve as SuperAdmin -> 200 OK (Status becomes PUBLISHED)
	req = httptest.NewRequest(http.MethodPut, "/api/blogs/"+createdBlog.ID+"/approve", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for approving blog, got %d: %s", rr.Code, rr.Body.String())
	}

	var approvedBlog models.Blog
	_ = json.Unmarshal(rr.Body.Bytes(), &approvedBlog)
	if approvedBlog.Status != models.BlogPublished {
		t.Errorf("expected status PUBLISHED, got %s", approvedBlog.Status)
	}

	// 15. PUT /api/blogs/{id}/feature toggle as SuperAdmin -> 200 OK
	req = httptest.NewRequest(http.MethodPut, "/api/blogs/"+createdBlog.ID+"/feature", bytes.NewBufferString(`{"isFeatured":true}`))
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for toggling feature, got %d", rr.Code)
	}

	// 16. GET /api/blogs/admin?status=PUBLISHED as SuperAdmin -> 200 OK
	req = httptest.NewRequest(http.MethodGet, "/api/blogs/admin?status=PUBLISHED", nil)
	req.Header.Set("Authorization", "Bearer "+superAdminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for admin blogs listing, got %d", rr.Code)
	}
}

func TestBatch2_Comments_And_Cascade_Deletion(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	superClerkID := "clerk_csuper_" + uuid.New().String()[:8]
	user1ID := uuid.New().String()
	user2ID := uuid.New().String()

	// Ensure test users exist in "User" table
	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "User" ("id", "clerkId", "email", "firstName", "lastName", "role", "createdAt", "updatedAt")
		VALUES 
			(gen_random_uuid()::text, $1, $1 || '@test.local', 'Super', 'Admin', 'SUPERADMIN', NOW(), NOW()),
			($2, 'clerk_' || $2, $2 || '@test.local', 'Commenter', 'One', 'USER', NOW(), NOW()),
			($3, 'clerk_' || $3, $3 || '@test.local', 'Commenter', 'Two', 'USER', NOW(), NOW())
		ON CONFLICT DO NOTHING;
	`, superClerkID, user1ID, user2ID)
	if err != nil {
		t.Fatalf("failed to insert comment test users: %v", err)
	}

	superToken, _ := srv.TokenManager.GenerateToken("usr_csuper", superClerkID+"@test.local", "Super", models.RoleSuperAdmin, &superClerkID)
	user1Token, _ := srv.TokenManager.GenerateToken(user1ID, user1ID+"@test.local", "User One", models.RoleUser, nil)
	user2Token, _ := srv.TokenManager.GenerateToken(user2ID, user2ID+"@test.local", "User Two", models.RoleUser, nil)

	// Create a test blog to attach comments to
	blogID := uuid.New().String()
	slug := "test-comment-blog-" + uuid.New().String()[:8]
	_, err = srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "Blog" ("id", "title", "slug", "content", "status", "isFeatured", "authorId", "createdAt", "updatedAt")
		VALUES ($1, 'Comment Test Post', $2, '{}', 'PUBLISHED', false, $3, NOW(), NOW());
	`, blogID, slug, superClerkID)
	if err != nil {
		t.Fatalf("failed to insert comment test blog: %v", err)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Blog" WHERE "id" = $1`, blogID)
	})

	// 1. GET /api/comments without blogId -> 400 Bad Request
	req := httptest.NewRequest(http.MethodGet, "/api/comments", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for comments list without blogId, got %d", rr.Code)
	}

	// 2. POST /api/comments unauthenticated -> 401 Unauthorized
	req = httptest.NewRequest(http.MethodPost, "/api/comments", bytes.NewBufferString(`{"blogId":"x","content":"y"}`))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated comment creation, got %d", rr.Code)
	}

	// 3. POST /api/comments valid parent comment -> 200 OK
	parentPayload := fmt.Sprintf(`{"blogId":"%s","content":"This is a root clinical question."}`, blogID)
	req = httptest.NewRequest(http.MethodPost, "/api/comments", bytes.NewBufferString(parentPayload))
	req.Header.Set("Authorization", "Bearer "+user1Token)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for comment creation, got %d: %s", rr.Code, rr.Body.String())
	}

	var commentResp struct {
		Comment models.CommentWithDetails `json:"comment"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &commentResp)
	parentCommentID := commentResp.Comment.ID
	if parentCommentID == "" {
		t.Fatalf("empty comment ID in response: %s", rr.Body.String())
	}

	// 4. POST /api/comments nested reply -> 200 OK (with parentId)
	replyPayload := fmt.Sprintf(`{"blogId":"%s","content":"Here is a direct answer.","parentId":"%s"}`, blogID, parentCommentID)
	req = httptest.NewRequest(http.MethodPost, "/api/comments", bytes.NewBufferString(replyPayload))
	req.Header.Set("Authorization", "Bearer "+user2Token)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for nested reply, got %d: %s", rr.Code, rr.Body.String())
	}

	// 5. GET /api/comments?blogId={id} -> 200 OK (Returns both comments)
	req = httptest.NewRequest(http.MethodGet, "/api/comments?blogId="+blogID, nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for listing comments, got %d", rr.Code)
	}

	var listResp struct {
		Comments []models.CommentWithDetails `json:"comments"`
	}
	_ = json.Unmarshal(rr.Body.Bytes(), &listResp)
	if len(listResp.Comments) != 2 {
		t.Errorf("expected 2 comments, got %d", len(listResp.Comments))
	}

	// 6. POST /api/comments/like -> Toggle ON (liked: true)
	likePayload := fmt.Sprintf(`{"commentId":"%s"}`, parentCommentID)
	req = httptest.NewRequest(http.MethodPost, "/api/comments/like", bytes.NewBufferString(likePayload))
	req.Header.Set("Authorization", "Bearer "+user2Token)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for comment like, got %d", rr.Code)
	}
	var likeResp1 map[string]bool
	_ = json.Unmarshal(rr.Body.Bytes(), &likeResp1)
	if likeResp1["liked"] != true {
		t.Errorf("expected liked true on first call, got %v", likeResp1["liked"])
	}

	// 7. POST /api/comments/like -> Toggle OFF (liked: false)
	req = httptest.NewRequest(http.MethodPost, "/api/comments/like", bytes.NewBufferString(likePayload))
	req.Header.Set("Authorization", "Bearer "+user2Token)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for second comment like, got %d", rr.Code)
	}
	var likeResp2 map[string]bool
	_ = json.Unmarshal(rr.Body.Bytes(), &likeResp2)
	if likeResp2["liked"] != false {
		t.Errorf("expected liked false on second call, got %v", likeResp2["liked"])
	}

	// Toggle back ON so we have a like in the DB to test cascade deletion
	req = httptest.NewRequest(http.MethodPost, "/api/comments/like", bytes.NewBufferString(likePayload))
	req.Header.Set("Authorization", "Bearer "+user2Token)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	// 8. DELETE /api/blogs/{id} -> 204 No Content
	// Tests cascade deletion: deleting blog should cascade delete its comments and likes
	req = httptest.NewRequest(http.MethodDelete, "/api/blogs/"+blogID, nil)
	req.Header.Set("Authorization", "Bearer "+superToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNoContent {
		t.Fatalf("expected 204 for blog deletion, got %d", rr.Code)
	}

	// Verify blog is gone
	req = httptest.NewRequest(http.MethodGet, "/api/blogs/"+blogID, nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNotFound {
		t.Errorf("expected 404 for deleted blog, got %d", rr.Code)
	}

	// Verify comments are cascade deleted from DB
	var commentCount int
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM "Comment" WHERE "blogId" = $1`, blogID).Scan(&commentCount)
	if commentCount != 0 {
		t.Errorf("expected 0 comments after blog deletion, found %d", commentCount)
	}

	// Verify comment likes are cascade deleted from DB
	var likeCount int
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM "CommentLike" WHERE "commentId" = $1`, parentCommentID).Scan(&likeCount)
	if likeCount != 0 {
		t.Errorf("expected 0 comment likes after cascade deletion, found %d", likeCount)
	}
}

func TestBatch2_CommentLike_Concurrency(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	superClerkID := "clerk_conc_" + uuid.New().String()[:8]
	blogID := uuid.New().String()
	commentID := uuid.New().String()

	// 1. Seed user, blog, and comment
	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "User" ("id", "clerkId", "email", "firstName", "lastName", "role", "createdAt", "updatedAt")
		VALUES (gen_random_uuid()::text, $1, $1 || '@test.local', 'Conc', 'Author', 'SUPERADMIN', NOW(), NOW());
	`, superClerkID)
	if err != nil {
		t.Fatalf("failed to seed author: %v", err)
	}

	_, err = srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "Blog" ("id", "title", "slug", "content", "status", "authorId", "createdAt", "updatedAt")
		VALUES ($1, 'Conc Blog', 'conc-blog-' || $1, '{"text":"test"}', 'PUBLISHED', $2, NOW(), NOW());
	`, blogID, superClerkID)
	if err != nil {
		t.Fatalf("failed to seed blog: %v", err)
	}

	// Fetch author user ID
	var authorUserID string
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT "id" FROM "User" WHERE "clerkId" = $1`, superClerkID).Scan(&authorUserID)

	_, err = srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "Comment" ("id", "content", "blogId", "authorId", "createdAt", "updatedAt")
		VALUES ($1, 'Concurrent test comment', $2, $3, NOW(), NOW());
	`, commentID, blogID, authorUserID)
	if err != nil {
		t.Fatalf("failed to seed comment: %v", err)
	}

	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Blog" WHERE "id" = $1`, blogID)
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "User" WHERE "clerkId" = $1`, superClerkID)
	})

	const numUsers = 20
	userTokens := make([]string, numUsers)
	for i := 0; i < numUsers; i++ {
		uID := uuid.New().String()
		uClerk := "clerk_u_" + uID[:8]
		_, err = srv.DB.Pool.Exec(context.Background(), `
			INSERT INTO "User" ("id", "clerkId", "email", "firstName", "lastName", "role", "createdAt", "updatedAt")
			VALUES ($1, $2, $2 || '@test.local', 'User', 'Test', 'USER', NOW(), NOW());
		`, uID, uClerk)
		if err != nil {
			t.Fatalf("failed to seed test user %d: %v", i, err)
		}
		defer func(uid, clk string) {
			_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "User" WHERE "id" = $1`, uid)
		}(uID, uClerk)

		tok, err := srv.TokenManager.GenerateTokenWithClerkID(uID, &uClerk, uClerk+"@test.local", "User Test", models.RoleUser, nil)
		if err != nil {
			t.Fatalf("failed to generate token: %v", err)
		}
		userTokens[i] = tok
	}

	// 2. Concurrently like comment across 20 distinct goroutines
	var wg sync.WaitGroup
	errCh := make(chan error, numUsers)

	likePayload := fmt.Sprintf(`{"commentId":"%s"}`, commentID)
	for i := 0; i < numUsers; i++ {
		wg.Add(1)
		go func(token string) {
			defer wg.Done()
			req := httptest.NewRequest(http.MethodPost, "/api/comments/like", bytes.NewBufferString(likePayload))
			req.Header.Set("Authorization", "Bearer "+token)
			req.Header.Set("Content-Type", "application/json")
			rr := httptest.NewRecorder()
			srv.Router.ServeHTTP(rr, req)

			if rr.Code != http.StatusOK {
				errCh <- fmt.Errorf("unexpected status code %d: %s", rr.Code, rr.Body.String())
				return
			}
			var resp map[string]bool
			if err := json.Unmarshal(rr.Body.Bytes(), &resp); err != nil {
				errCh <- fmt.Errorf("invalid json response: %v", err)
				return
			}
			if !resp["liked"] {
				errCh <- fmt.Errorf("expected liked=true, got false")
			}
		}(userTokens[i])
	}
	wg.Wait()
	close(errCh)

	for e := range errCh {
		t.Errorf("concurrent like error: %v", e)
	}

	// Verify DB has exactly numUsers likes
	var count int
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM "CommentLike" WHERE "commentId" = $1`, commentID).Scan(&count)
	if count != numUsers {
		t.Errorf("expected %d likes in DB, got %d", numUsers, count)
	}

	// 3. Concurrently unlike comment across the same 20 users
	errCh2 := make(chan error, numUsers)
	for i := 0; i < numUsers; i++ {
		wg.Add(1)
		go func(token string) {
			defer wg.Done()
			req := httptest.NewRequest(http.MethodPost, "/api/comments/like", bytes.NewBufferString(likePayload))
			req.Header.Set("Authorization", "Bearer "+token)
			req.Header.Set("Content-Type", "application/json")
			rr := httptest.NewRecorder()
			srv.Router.ServeHTTP(rr, req)

			if rr.Code != http.StatusOK {
				errCh2 <- fmt.Errorf("unexpected status code %d: %s", rr.Code, rr.Body.String())
				return
			}
			var resp map[string]bool
			if err := json.Unmarshal(rr.Body.Bytes(), &resp); err != nil {
				errCh2 <- fmt.Errorf("invalid json response: %v", err)
				return
			}
			if resp["liked"] {
				errCh2 <- fmt.Errorf("expected liked=false on toggle off, got true")
			}
		}(userTokens[i])
	}
	wg.Wait()
	close(errCh2)

	for e := range errCh2 {
		t.Errorf("concurrent unlike error: %v", e)
	}

	// Verify DB has exactly 0 likes after all 20 unliked
	_ = srv.DB.Pool.QueryRow(context.Background(), `SELECT COUNT(*) FROM "CommentLike" WHERE "commentId" = $1`, commentID).Scan(&count)
	if count != 0 {
		t.Errorf("expected 0 likes in DB after concurrent unlikes, got %d", count)
	}
}
