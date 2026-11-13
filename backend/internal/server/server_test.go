package server_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"strings"
	"sync"
	"testing"
	"time"

	"healcancer/backend/internal/config"
	"healcancer/backend/internal/database"
	"healcancer/backend/internal/models"
	"healcancer/backend/internal/server"
)

var (
	testServerCache *server.Server
	testServerOnce  sync.Once
	testServerSkip  string
)

func initTestServer() {
	urls := []string{}
	if envURL := os.Getenv("TEST_DATABASE_URL"); envURL != "" {
		urls = append(urls, envURL)
	}

	urls = append(urls,
		"postgres://postgres:postgres@127.0.0.1:5432/healcancer_test?sslmode=disable",
		"postgres://healcancer_user:local_dev_password@127.0.0.1:5432/healcancer_test?sslmode=disable",
	)

	cmd := exec.Command("wsl", "-d", "Debian", "-e", "hostname", "-I")
	if out, err := cmd.Output(); err == nil {
		fields := strings.Fields(string(out))
		if len(fields) > 0 {
			wslIP := fields[0]
			urls = append(urls,
				fmt.Sprintf("postgres://postgres:postgres@%s:5432/healcancer_test?sslmode=disable", wslIP),
				fmt.Sprintf("postgres://healcancer_user:local_dev_password@%s:5432/healcancer_test?sslmode=disable", wslIP),
				fmt.Sprintf("postgres://postgres@%s:5432/healcancer_test?sslmode=disable", wslIP),
			)
		}
	}

	for _, u := range urls {
		cfg := &config.Config{
			Port:                 "8080",
			DatabaseURL:          u,
			JWTSecret:            "test_jwt_secret_must_be_very_long_and_secure_32_bytes!",
			JWTExpiry:            24 * time.Hour,
			MaxDBConns:           5,
			MinDBConns:           1,
			PatientPartnerSecret: "test_partner_secret_healcancer_2026_local_key",
		}
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		db, err := database.New(ctx, cfg)
		cancel()
		if err == nil {
			_, _ = db.Pool.Exec(context.Background(), `
				ALTER TABLE IF EXISTS "ContactInquiry" ALTER COLUMN "email" DROP NOT NULL;
				ALTER TABLE IF EXISTS "ContactInquiry" ALTER COLUMN "whoFor" DROP NOT NULL;
				ALTER TABLE IF EXISTS "ContactInquiry" ALTER COLUMN "message" DROP NOT NULL;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "country" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "state" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "lga" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "program" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "contactNotes" TEXT;
				ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "lastContactedAt" TIMESTAMP WITH TIME ZONE;
				ALTER TABLE IF EXISTS "Blog" ADD COLUMN IF NOT EXISTS "featuredImageAlt" TEXT;
				ALTER TABLE IF EXISTS "Blog" ADD COLUMN IF NOT EXISTS "structuredData" JSONB;
				ALTER TABLE IF EXISTS "Blog" ADD COLUMN IF NOT EXISTS "originalBlogId" TEXT;
			`)
			srv := server.New(cfg, db)
			testServerCache = srv
			return
		}
	}

	testServerSkip = "Database unavailable for server tests"
}

func getTestServer(t *testing.T) *server.Server {
	t.Helper()
	testServerOnce.Do(initTestServer)
	if testServerCache == nil {
		t.Skip(testServerSkip)
		return nil
	}
	return testServerCache
}

func TestHealthCheck(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	req := httptest.NewRequest(http.MethodGet, "/api/health", nil)
	rr := httptest.NewRecorder()

	srv.Router.ServeHTTP(rr, req)

	if rr.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d: %s", rr.Code, rr.Body.String())
	}

	var resp map[string]any
	if err := json.Unmarshal(rr.Body.Bytes(), &resp); err != nil {
		t.Fatalf("invalid json response: %v", err)
	}

	if resp["status"] != "healthy" {
		t.Errorf("expected status 'healthy', got %v", resp["status"])
	}
	if resp["database"] != "healthy" {
		t.Errorf("expected database 'healthy', got %v", resp["database"])
	}
}

func TestAuth_LoginValidation_And_Protection(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		return
	}

	// 1. Invalid payload to /api/v1/auth/login
	body := bytes.NewBufferString(`{"identifier":"","password":""}`)
	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/login", body)
	req.Header.Set("Content-Type", "application/json")
	rr := httptest.NewRecorder()

	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusBadRequest {
		t.Errorf("expected status 400 for empty login, got %d", rr.Code)
	}

	// 2. Non-existent user credentials
	body = bytes.NewBufferString(`{"identifier":"nonexistent@test.local","password":"wrongpassword"}`)
	req = httptest.NewRequest(http.MethodPost, "/api/v1/auth/login", body)
	req.Header.Set("Content-Type", "application/json")
	rr = httptest.NewRecorder()

	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401 for bad credentials, got %d", rr.Code)
	}

	// 3. /api/v1/auth/me without authorization header
	req = httptest.NewRequest(http.MethodGet, "/api/v1/auth/me", nil)
	rr = httptest.NewRecorder()

	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401 for unauthorized /me, got %d", rr.Code)
	}

	// 4. /api/v1/auth/me with valid Bearer token
	token, err := srv.TokenManager.GenerateToken("user_123", "doctor@test.local", "Dr. Test", models.RoleDoctor, nil)
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	req = httptest.NewRequest(http.MethodGet, "/api/v1/auth/me", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rr = httptest.NewRecorder()

	srv.Router.ServeHTTP(rr, req)
	if rr.Code != http.StatusOK {
		t.Fatalf("expected status 200 with valid bearer token, got %d: %s", rr.Code, rr.Body.String())
	}

	var meResp map[string]any
	if err := json.Unmarshal(rr.Body.Bytes(), &meResp); err != nil {
		t.Fatalf("failed to parse /me response: %v", err)
	}

	if meResp["userId"] != "user_123" || meResp["role"] != "DOCTOR" {
		t.Errorf("expected user_123 DOCTOR, got id=%v role=%v", meResp["userId"], meResp["role"])
	}
}
