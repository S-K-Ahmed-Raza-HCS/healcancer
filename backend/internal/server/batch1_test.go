package server_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/google/uuid"
	"healcancer/backend/internal/models"
)

func TestBatch1_PublicRoutes(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	// 1. GET /api/test-route
	req := httptest.NewRequest(http.MethodGet, "/api/test-route", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for test-route, got %d", rr.Code)
	}

	var testResp map[string]string
	_ = json.Unmarshal(rr.Body.Bytes(), &testResp)
	if testResp["message"] != "Test route working" {
		t.Errorf("expected 'Test route working', got %v", testResp["message"])
	}

	// 2. POST /api/contact - Validation failure on empty body
	req = httptest.NewRequest(http.MethodPost, "/api/contact", bytes.NewBufferString(`{}`))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for empty contact submission, got %d", rr.Code)
	}

	// 3. POST /api/contact - Quick Care WhatsApp submission (Name + Indian Phone + Agree)
	tag := uuid.New().String()[:8]
	quickCarePayload := fmt.Sprintf(`{
		"fullName": "QuickCare Lead %s",
		"phone": "+919911942395",
		"agree": true
	}`, tag)
	req = httptest.NewRequest(http.MethodPost, "/api/contact", bytes.NewBufferString(quickCarePayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for quick care submission, got %d: %s", rr.Code, rr.Body.String())
	}
	var quickCareResp map[string]any
	_ = json.Unmarshal(rr.Body.Bytes(), &quickCareResp)
	if quickCareResp["success"] != true {
		t.Errorf("expected success true for quick care, got %v", quickCareResp["success"])
	}

	// 4. POST /api/contact - Honeypot bot protection (botField non-empty -> blocked)
	botPayload := `{
		"fullName": "Automated Spam Bot",
		"phone": "+919911942395",
		"agree": true,
		"botField": "http://spam-link.ru"
	}`
	req = httptest.NewRequest(http.MethodPost, "/api/contact", bytes.NewBufferString(botPayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for honeypot bot submission, got %d", rr.Code)
	}
	var botResp map[string]any
	_ = json.Unmarshal(rr.Body.Bytes(), &botResp)
	if botResp["error"] != "Submission blocked" {
		t.Errorf("expected 'Submission blocked' error, got %v", botResp["error"])
	}

	// 5. POST /api/contact - Invalid Indian phone format
	invalidPhonePayload := `{
		"fullName": "Test User",
		"phone": "12345abc",
		"agree": true
	}`
	req = httptest.NewRequest(http.MethodPost, "/api/contact", bytes.NewBufferString(invalidPhonePayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for invalid phone format, got %d", rr.Code)
	}

	// 6. POST /api/contact - Missing agreement
	noAgreePayload := `{
		"fullName": "Test User",
		"phone": "+919911942395",
		"agree": false
	}`
	req = httptest.NewRequest(http.MethodPost, "/api/contact", bytes.NewBufferString(noAgreePayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 when agree=false, got %d", rr.Code)
	}

	// 7. POST /api/contact - Legacy full submission with email & message
	contactPayload := fmt.Sprintf(`{
		"fullName": "Batch1 Public User %s",
		"email": "public_%s@test.local",
		"whoFor": "Self",
		"message": "Testing public contact ingestion endpoint.",
		"agree": true
	}`, tag, tag)
	req = httptest.NewRequest(http.MethodPost, "/api/contact", bytes.NewBufferString(contactPayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for legacy contact submission, got %d: %s", rr.Code, rr.Body.String())
	}

	// 8. POST /api/contact - Invalid email format failure
	badEmailPayload := `{
		"fullName": "Test User",
		"email": "not-an-email",
		"whoFor": "Self",
		"message": "Testing bad email.",
		"agree": true
	}`
	req = httptest.NewRequest(http.MethodPost, "/api/contact", bytes.NewBufferString(badEmailPayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for bad email format, got %d", rr.Code)
	}

	// 9. POST /api/contact - Character limit failure (>100 chars in email)
	longEmailPayload := fmt.Sprintf(`{
		"fullName": "Test User",
		"email": "%s@test.com",
		"whoFor": "Self",
		"message": "Testing limit.",
		"agree": true
	}`, string(make([]byte, 120)))
	req = httptest.NewRequest(http.MethodPost, "/api/contact", bytes.NewBufferString(longEmailPayload))
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for oversized email, got %d", rr.Code)
	}
}

func TestBatch1_DataRecords_Endpoints(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	userToken, _ := srv.TokenManager.GenerateToken("usr_data_test", "user@test.local", "User", models.RoleUser, nil)

	// 1. GET /api/data without auth -> 401
	req := httptest.NewRequest(http.MethodGet, "/api/data", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected 401 for unauthenticated /api/data, got %d", rr.Code)
	}

	// 2. POST /api/data without title -> 400
	req = httptest.NewRequest(http.MethodPost, "/api/data", bytes.NewBufferString(`{"description": "no title"}`))
	req.Header.Set("Authorization", "Bearer "+userToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for missing title, got %d", rr.Code)
	}

	// 3. POST /api/data valid creation -> 200
	tag := uuid.New().String()[:8]
	title := "Registry Export " + tag
	req = httptest.NewRequest(http.MethodPost, "/api/data", bytes.NewBufferString(fmt.Sprintf(`{"title":"%s","description":"desc"}`, title)))
	req.Header.Set("Authorization", "Bearer "+userToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for valid /api/data POST, got %d: %s", rr.Code, rr.Body.String())
	}

	var createdDR models.DataRecord
	_ = json.Unmarshal(rr.Body.Bytes(), &createdDR)
	if createdDR.Title != title || createdDR.Status != "active" {
		t.Errorf("unexpected record: %+v", createdDR)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "DataRecord" WHERE "id" = $1`, createdDR.ID)
	})

	// 4. GET /api/data with auth -> 200 array
	req = httptest.NewRequest(http.MethodGet, "/api/data", nil)
	req.Header.Set("Authorization", "Bearer "+userToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for authenticated /api/data, got %d", rr.Code)
	}

	var list []models.DataRecord
	_ = json.Unmarshal(rr.Body.Bytes(), &list)
	if len(list) == 0 {
		t.Error("expected non-empty list of data records")
	}

	// 5. GET /api/maps/key with auth -> 200
	req = httptest.NewRequest(http.MethodGet, "/api/maps/key", nil)
	req.Header.Set("Authorization", "Bearer "+userToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for /api/maps/key, got %d", rr.Code)
	}
}

func TestBatch1_Authors_CRUD_And_RBAC(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	adminToken, _ := srv.TokenManager.GenerateToken("admin_author", "admin@test.local", "Admin", models.RoleAdmin, nil)
	userToken, _ := srv.TokenManager.GenerateToken("user_regular", "user@test.local", "User", models.RoleUser, nil)

	// 1. GET /api/authors (Public) -> 200
	req := httptest.NewRequest(http.MethodGet, "/api/authors", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for public /api/authors, got %d", rr.Code)
	}

	// 2. POST /api/authors as non-admin -> 403 Forbidden
	req = httptest.NewRequest(http.MethodPost, "/api/authors", bytes.NewBufferString(`{"name":"Should Fail"}`))
	req.Header.Set("Authorization", "Bearer "+userToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for non-admin author create, got %d", rr.Code)
	}

	// 3. POST /api/authors as Admin without name -> 400
	req = httptest.NewRequest(http.MethodPost, "/api/authors", bytes.NewBufferString(`{"occupation":"Doc"}`))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected 400 for missing name, got %d", rr.Code)
	}

	// 4. POST /api/authors as Admin valid -> 200
	tag := uuid.New().String()[:8]
	authorName := "Dr. Batch Author " + tag
	req = httptest.NewRequest(http.MethodPost, "/api/authors", bytes.NewBufferString(fmt.Sprintf(`{"name":"%s","position":"Director"}`, authorName)))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for admin author create, got %d: %s", rr.Code, rr.Body.String())
	}

	var createdAuthor models.Author
	_ = json.Unmarshal(rr.Body.Bytes(), &createdAuthor)
	if createdAuthor.ID == "" || createdAuthor.Name != authorName {
		t.Fatalf("unexpected author: %+v", createdAuthor)
	}
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Author" WHERE "id" = $1`, createdAuthor.ID)
	})

	// 5. GET /api/authors/{id} (Public) -> 200
	req = httptest.NewRequest(http.MethodGet, "/api/authors/"+createdAuthor.ID, nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for /api/authors/{id}, got %d", rr.Code)
	}

	// 6. PUT /api/authors/{id} as Admin -> 200
	updatedName := authorName + " Updated"
	req = httptest.NewRequest(http.MethodPut, "/api/authors/"+createdAuthor.ID, bytes.NewBufferString(fmt.Sprintf(`{"name":"%s"}`, updatedName)))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for author update, got %d", rr.Code)
	}

	// 7. Associate blog with author to test delete constraint
	testBlogID := uuid.New().String()
	testSlug := "test-author-blog-" + tag
	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "Blog" ("id", "title", "slug", "content", "status", "isFeatured", "authorId", "blogAuthorId", "createdAt", "updatedAt")
		VALUES ($1, 'Test Blog', $2, '{}', 'DRAFT', false, 'admin_author', $3, NOW(), NOW())
	`, testBlogID, testSlug, createdAuthor.ID)
	if err == nil {
		// Attempt delete -> should fail with 400
		req = httptest.NewRequest(http.MethodDelete, "/api/authors/"+createdAuthor.ID, nil)
		req.Header.Set("Authorization", "Bearer "+adminToken)
		rr = httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusBadRequest {
			t.Errorf("expected 400 when deleting author with blogs, got %d", rr.Code)
		}
		// Clean up blog
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Blog" WHERE "id" = $1`, testBlogID)
	}

	// 8. DELETE /api/authors/{id} as Admin -> 204 No Content
	req = httptest.NewRequest(http.MethodDelete, "/api/authors/"+createdAuthor.ID, nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNoContent {
		t.Fatalf("expected 204 for author delete, got %d", rr.Code)
	}

	// 9. GET /api/authors/{id} after deletion -> 404
	req = httptest.NewRequest(http.MethodGet, "/api/authors/"+createdAuthor.ID, nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNotFound {
		t.Errorf("expected 404 after deletion, got %d", rr.Code)
	}
}

func TestBatch1_Reviewers_Endpoints_And_RBAC(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	adminToken, _ := srv.TokenManager.GenerateToken("admin_rev", "admin_rev@test.local", "Admin", models.RoleAdmin, nil)
	userToken, _ := srv.TokenManager.GenerateToken("user_rev", "user_rev@test.local", "User", models.RoleUser, nil)

	// 1. GET /api/reviewers/profile (Public) -> 200
	req := httptest.NewRequest(http.MethodGet, "/api/reviewers/profile", nil)
	rr := httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for public /api/reviewers/profile, got %d", rr.Code)
	}

	// 2. POST /api/reviewers/profile as non-admin -> 403
	req = httptest.NewRequest(http.MethodPost, "/api/reviewers/profile", bytes.NewBufferString(`{"name":"Dr. Fail"}`))
	req.Header.Set("Authorization", "Bearer "+userToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusForbidden {
		t.Errorf("expected 403 for non-admin reviewer create, got %d", rr.Code)
	}

	// 3. POST /api/reviewers/profile as Admin -> 200
	tag := uuid.New().String()[:8]
	revName := "Dr. Clinical Reviewer " + tag
	req = httptest.NewRequest(http.MethodPost, "/api/reviewers/profile", bytes.NewBufferString(fmt.Sprintf(`{"name":"%s","occupation":"Oncologist"}`, revName)))
	req.Header.Set("Authorization", "Bearer "+adminToken)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for admin reviewer profile create, got %d: %s", rr.Code, rr.Body.String())
	}

	var createdRev models.Reviewer
	_ = json.Unmarshal(rr.Body.Bytes(), &createdRev)
	t.Cleanup(func() {
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Reviewer" WHERE "id" = $1`, createdRev.ID)
	})

	// 4. GET /api/reviewers/profile/{id} -> 200
	req = httptest.NewRequest(http.MethodGet, "/api/reviewers/profile/"+createdRev.ID, nil)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Errorf("expected 200 for reviewer profile get, got %d", rr.Code)
	}

	// 5. Associate blog with reviewer to test delete constraint
	testBlogID := uuid.New().String()
	testSlug := "test-reviewer-blog-" + tag
	_, err := srv.DB.Pool.Exec(context.Background(), `
		INSERT INTO "Blog" ("id", "title", "slug", "content", "status", "isFeatured", "authorId", "reviewerId", "createdAt", "updatedAt")
		VALUES ($1, 'Reviewer Test Blog', $2, '{}', 'DRAFT', false, 'admin_rev', $3, NOW(), NOW())
	`, testBlogID, testSlug, createdRev.ID)
	if err == nil {
		// Attempt delete -> should fail with 400
		req = httptest.NewRequest(http.MethodDelete, "/api/reviewers/profile/"+createdRev.ID, nil)
		req.Header.Set("Authorization", "Bearer "+adminToken)
		rr = httptest.NewRecorder()
		srv.Router.ServeHTTP(rr, req)
		if rr.Code != http.StatusBadRequest {
			t.Errorf("expected 400 when deleting reviewer with blogs, got %d", rr.Code)
		}
		// Clean up blog
		_, _ = srv.DB.Pool.Exec(context.Background(), `DELETE FROM "Blog" WHERE "id" = $1`, testBlogID)
	}

	// 6. DELETE /api/reviewers/profile/{id} as Admin -> 204 No Content
	req = httptest.NewRequest(http.MethodDelete, "/api/reviewers/profile/"+createdRev.ID, nil)
	req.Header.Set("Authorization", "Bearer "+adminToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusNoContent {
		t.Fatalf("expected 204 for reviewer profile delete, got %d", rr.Code)
	}

	// 7. GET /api/reviewers (requires authentication) -> 200
	req = httptest.NewRequest(http.MethodGet, "/api/reviewers", nil)
	req.Header.Set("Authorization", "Bearer "+userToken)
	rr = httptest.NewRecorder()
	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected 200 for authenticated /api/reviewers, got %d", rr.Code)
	}
}

func TestDiscordWebhookDispatch(t *testing.T) {
	var receivedPayload map[string]any
	var received bool
	mockDiscordServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_ = json.NewDecoder(r.Body).Decode(&receivedPayload)
		received = true
		w.WriteHeader(http.StatusNoContent)
	}))
	defer mockDiscordServer.Close()

	srv := getTestServer(t)
	if srv == nil {
		return
	}
	originalWebhook := srv.Config.DiscordWebhookURL
	srv.Config.DiscordWebhookURL = mockDiscordServer.URL
	defer func() { srv.Config.DiscordWebhookURL = originalWebhook }()

	phone := "+919911942395"
	ci := &models.ContactInquiry{
		FullName: "Webhook RealWorld Tester",
		Phone:    &phone,
		Agree:    true,
	}

	srv.SendDiscordContactWebhook(ci)

	// Wait up to 500ms for background goroutine
	for i := 0; i < 10; i++ {
		if received {
			break
		}
		time.Sleep(50 * time.Millisecond)
	}

	if !received {
		t.Fatalf("expected mock discord server to receive webhook payload")
	}

	embeds, ok := receivedPayload["embeds"].([]any)
	if !ok || len(embeds) == 0 {
		t.Fatalf("expected embeds array in discord payload, got %v", receivedPayload)
	}
	firstEmbed := embeds[0].(map[string]any)
	if firstEmbed["title"] != "🚨 New Quick Care Inquiry" {
		t.Errorf("expected title '🚨 New Quick Care Inquiry', got %v", firstEmbed["title"])
	}
}
