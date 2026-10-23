package sakhi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"healcancer/backend/internal/sakhi"
)

func TestSakhi_MissingCredentials(t *testing.T) {
	svc := sakhi.NewService("", "", "", nil)
	ctx := context.Background()

	_, err := svc.FetchDashboardData(ctx)
	if err == nil {
		t.Fatalf("expected error for missing credentials, got nil")
	}
	if !strings.Contains(err.Error(), "missing required environment variable") {
		t.Errorf("expected missing env error, got: %v", err)
	}
}

func TestSakhi_SuccessfulFlow(t *testing.T) {
	var loginCalls int32
	var dataCalls int32

	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/v1/auth/login":
			atomic.AddInt32(&loginCalls, 1)
			var req map[string]string
			if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
				http.Error(w, "bad request", http.StatusBadRequest)
				return
			}
			if req["email"] != "admin@sakhi.test" || req["password"] != "secret123" {
				http.Error(w, "unauthorized", http.StatusUnauthorized)
				return
			}
			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(map[string]any{
				"accessToken": "valid-jwt-token-123",
			})

		case "/v1/users/all-data":
			atomic.AddInt32(&dataCalls, 1)
			authHeader := r.Header.Get("Authorization")
			if authHeader != "Bearer valid-jwt-token-123" {
				http.Error(w, "unauthorized", http.StatusUnauthorized)
				return
			}
			w.Header().Set("Content-Type", "application/json")
			_ = json.NewEncoder(w).Encode(map[string]any{
				"users": []map[string]any{
					{
						"id":        "usr-1",
						"firstName": "John",
						"lastName":  "Doe",
						"email":     "john@sakhi.test",
						"role":      "PATIENT",
					},
				},
				"calculatorData": []map[string]any{
					{
						"id":      "calc-1",
						"userId":  "usr-1",
						"type":    "oral_cancer",
						"inputs":  map[string]any{"tobacco": true},
						"results": map[string]any{"risk": "high"},
					},
				},
			})

		default:
			http.NotFound(w, r)
		}
	}))
	defer ts.Close()

	svc := sakhi.NewService(ts.URL, "admin@sakhi.test", "secret123", ts.Client())
	ctx := context.Background()

	resp, err := svc.FetchDashboardData(ctx)
	if err != nil {
		t.Fatalf("unexpected fetch error: %v", err)
	}

	if resp.Status != "success" {
		t.Errorf("expected status 'success', got %s", resp.Status)
	}
	if len(resp.Data.Users) != 1 {
		t.Fatalf("expected 1 user, got %d", len(resp.Data.Users))
	}
	if resp.Data.Users[0].FullName != "John Doe" {
		t.Errorf("expected fullName 'John Doe', got '%s'", resp.Data.Users[0].FullName)
	}
	if len(resp.Data.CalculatorData) != 1 {
		t.Fatalf("expected 1 calculator record, got %d", len(resp.Data.CalculatorData))
	}
	if resp.Data.CalculatorData[0].Type != "oral_cancer" {
		t.Errorf("expected type 'oral_cancer', got '%s'", resp.Data.CalculatorData[0].Type)
	}

	if atomic.LoadInt32(&loginCalls) != 1 {
		t.Errorf("expected 1 login call, got %d", atomic.LoadInt32(&loginCalls))
	}
	if atomic.LoadInt32(&dataCalls) != 1 {
		t.Errorf("expected 1 data call, got %d", atomic.LoadInt32(&dataCalls))
	}

	// Second fetch should use cached token without re-logging in
	resp2, err := svc.FetchDashboardData(ctx)
	if err != nil {
		t.Fatalf("unexpected second fetch error: %v", err)
	}
	if len(resp2.Data.Users) != 1 {
		t.Errorf("expected 1 user in second fetch")
	}
	if atomic.LoadInt32(&loginCalls) != 1 {
		t.Errorf("expected login calls to remain 1 due to token cache, got %d", atomic.LoadInt32(&loginCalls))
	}
}

func TestSakhi_ExpiredTokenRetryOn401(t *testing.T) {
	var loginCalls int32
	var dataCalls int32

	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/v1/auth/login":
			count := atomic.AddInt32(&loginCalls, 1)
			w.Header().Set("Content-Type", "application/json")
			if count == 1 {
				_ = json.NewEncoder(w).Encode(map[string]any{"accessToken": "initial-expired-token"})
			} else {
				_ = json.NewEncoder(w).Encode(map[string]any{"accessToken": "fresh-token-456"})
			}

		case "/v1/users/all-data":
			atomic.AddInt32(&dataCalls, 1)
			authHeader := r.Header.Get("Authorization")
			if authHeader == "Bearer initial-expired-token" {
				http.Error(w, `{"error":"token expired"}`, http.StatusUnauthorized)
				return
			}
			if authHeader == "Bearer fresh-token-456" {
				w.Header().Set("Content-Type", "application/json")
				_ = json.NewEncoder(w).Encode(map[string]any{
					"users":          []map[string]any{},
					"calculatorData": []map[string]any{},
				})
				return
			}
			http.Error(w, "unexpected token", http.StatusUnauthorized)

		default:
			http.NotFound(w, r)
		}
	}))
	defer ts.Close()

	svc := sakhi.NewService(ts.URL, "admin@sakhi.test", "secret123", ts.Client())
	ctx := context.Background()

	resp, err := svc.FetchDashboardData(ctx)
	if err != nil {
		t.Fatalf("expected successful recovery after 401 retry, got error: %v", err)
	}

	if resp.Status != "success" {
		t.Errorf("expected status 'success', got '%s'", resp.Status)
	}
	if atomic.LoadInt32(&loginCalls) != 2 {
		t.Errorf("expected 2 login calls (initial + retry), got %d", atomic.LoadInt32(&loginCalls))
	}
	if atomic.LoadInt32(&dataCalls) != 2 {
		t.Errorf("expected 2 data calls (initial 401 + retry 200), got %d", atomic.LoadInt32(&dataCalls))
	}
}

func TestSakhi_UpstreamFailures(t *testing.T) {
	// 1. Upstream 500 server error
	ts500 := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "internal server crash", http.StatusInternalServerError)
	}))
	defer ts500.Close()

	svc500 := sakhi.NewService(ts500.URL, "admin@sakhi.test", "secret123", ts500.Client())
	ctx := context.Background()

	_, err := svc500.FetchDashboardData(ctx)
	if err == nil {
		t.Fatalf("expected error from 500 response, got nil")
	}

	// 2. Upstream malformed JSON
	tsBadJSON := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte("not valid json <<>>"))
	}))
	defer tsBadJSON.Close()

	svcBadJSON := sakhi.NewService(tsBadJSON.URL, "admin@sakhi.test", "secret123", tsBadJSON.Client())
	_, err = svcBadJSON.FetchDashboardData(ctx)
	if err == nil {
		t.Fatalf("expected error from malformed JSON response, got nil")
	}

	// 3. Unreachable host / timeout
	unreachableClient := &http.Client{Timeout: 50 * time.Millisecond}
	svcUnreachable := sakhi.NewService("http://127.0.0.1:59999", "admin@sakhi.test", "secret123", unreachableClient)
	_, err = svcUnreachable.FetchDashboardData(ctx)
	if err == nil {
		t.Fatalf("expected network error from unreachable host, got nil")
	}
}
