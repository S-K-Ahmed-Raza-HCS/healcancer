package server_test

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/google/uuid"
	"healcancer/backend/internal/models"
)

// TestSmoke_Suite runs a bounded set of local HTTP smoke tests against a real TCP HTTP server.
func TestSmoke_Suite(t *testing.T) {
	srv := getTestServer(t)
	if srv == nil {
		t.Skip("Database unavailable for HTTP smoke tests")
		return
	}

	ts := httptest.NewServer(srv.Router)
	defer ts.Close()

	client := ts.Client()
	// Disable automatic redirect following so we can inspect redirect responses
	client.CheckRedirect = func(req *http.Request, via []*http.Request) error {
		return http.ErrUseLastResponse
	}

	t.Run("Health_Check", func(t *testing.T) {
		resp, err := client.Get(ts.URL + "/api/health")
		if err != nil {
			t.Fatalf("GET /api/health failed: %v", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusOK {
			t.Fatalf("expected 200 OK for /api/health, got %d", resp.StatusCode)
		}

		var body map[string]any
		if err := json.NewDecoder(resp.Body).Decode(&body); err != nil {
			t.Fatalf("failed to decode health response: %v", err)
		}
		if body["status"] != "healthy" {
			t.Errorf("expected status 'healthy', got %v", body["status"])
		}
	})

	t.Run("Signout_HTML_Navigation_Redirect", func(t *testing.T) {
		req, _ := http.NewRequest(http.MethodGet, ts.URL+"/api/auth/signout?redirectTo=/login", nil)
		req.Header.Set("Accept", "text/html,application/xhtml+xml")

		resp, err := client.Do(req)
		if err != nil {
			t.Fatalf("GET /api/auth/signout failed: %v", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusSeeOther {
			t.Errorf("expected 303 See Other for HTML signout link, got %d", resp.StatusCode)
		}
		loc := resp.Header.Get("Location")
		if loc != "/login" {
			t.Errorf("expected Location header '/login', got '%s'", loc)
		}

		// Verify session cookies were cleared
		cookies := resp.Cookies()
		foundSessionCleared := false
		for _, c := range cookies {
			if c.Name == "healcancer_session" && c.MaxAge < 0 {
				foundSessionCleared = true
			}
		}
		if !foundSessionCleared {
			t.Errorf("expected healcancer_session cookie to be cleared with MaxAge < 0")
		}
	})

	t.Run("Signout_JSON_API_Call", func(t *testing.T) {
		req, _ := http.NewRequest(http.MethodPost, ts.URL+"/api/auth/signout", strings.NewReader("{}"))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Accept", "application/json")

		resp, err := client.Do(req)
		if err != nil {
			t.Fatalf("POST /api/auth/signout failed: %v", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusOK {
			t.Fatalf("expected 200 OK for JSON signout, got %d", resp.StatusCode)
		}

		var body map[string]any
		_ = json.NewDecoder(resp.Body).Decode(&body)
		if body["success"] != true {
			t.Errorf("expected success: true, got %v", body["success"])
		}
	})

	t.Run("Auth_FailClosed_InvalidCredentials", func(t *testing.T) {
		payload := `{"identifier":"nonexistent_user@heal-cancer.test","password":"InvalidPassword123!"}`
		resp, err := client.Post(ts.URL+"/api/auth/login", "application/json", strings.NewReader(payload))
		if err != nil {
			t.Fatalf("POST /api/auth/login failed: %v", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusUnauthorized {
			t.Errorf("expected 401 Unauthorized for invalid login, got %d", resp.StatusCode)
		}
	})

	t.Run("ProtectedRoutes_FailClosed_WithoutToken", func(t *testing.T) {
		protectedPaths := []string{
			"/api/patient/profile",
			"/api/patient/history",
			"/api/dashboard-data",
			"/api/dashboard/doctors",
			"/api/doctor/treatment",
		}
		for _, p := range protectedPaths {
			resp, err := client.Get(ts.URL + p)
			if err != nil {
				t.Fatalf("GET %s failed: %v", p, err)
			}
			resp.Body.Close()

			if resp.StatusCode != http.StatusUnauthorized && resp.StatusCode != http.StatusMethodNotAllowed {
				t.Errorf("expected 401 Unauthorized for unauthenticated %s, got %d", p, resp.StatusCode)
			}
		}
	})

	t.Run("Risk_Questionnaire_Submission", func(t *testing.T) {
		payload := `{
			"name": "Audit Smoke Test Patient",
			"age": 52,
			"phone": "+919876543210",
			"answers": {
				"cough": "yes",
				"smoking": "heavy"
			}
		}`
		resp, err := client.Post(ts.URL+"/api/risk-men", "application/json", strings.NewReader(payload))
		if err != nil {
			t.Fatalf("POST /api/risk-men failed: %v", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusOK {
			body, _ := io.ReadAll(resp.Body)
			t.Fatalf("expected 200 OK for /api/risk-men, got %d: %s", resp.StatusCode, string(body))
		}

		var body map[string]any
		if err := json.NewDecoder(resp.Body).Decode(&body); err != nil {
			t.Fatalf("failed to decode response: %v", err)
		}
		if _, exists := body["bucket"]; !exists {
			t.Errorf("expected 'bucket' in risk evaluation response, got %v", body)
		}
	})

	t.Run("Patient_Recovery_EnumerationDefense", func(t *testing.T) {
		reqExisting, _ := http.NewRequest(http.MethodPost, ts.URL+"/api/patient/recover-id", strings.NewReader(`{"emailOrPhone":"existing_test@example.com"}`))
		reqExisting.Header.Set("Content-Type", "application/json")
		respExisting, err := client.Do(reqExisting)
		if err != nil {
			t.Fatalf("POST /api/patient/recover-id failed: %v", err)
		}
		bodyExisting, _ := io.ReadAll(respExisting.Body)
		respExisting.Body.Close()

		reqNonexistent, _ := http.NewRequest(http.MethodPost, ts.URL+"/api/patient/recover-id", strings.NewReader(`{"emailOrPhone":"nonexistent_random@example.com"}`))
		reqNonexistent.Header.Set("Content-Type", "application/json")
		respNonexistent, err := client.Do(reqNonexistent)
		if err != nil {
			t.Fatalf("POST /api/patient/recover-id failed: %v", err)
		}
		bodyNonexistent, _ := io.ReadAll(respNonexistent.Body)
		respNonexistent.Body.Close()

		if respExisting.StatusCode != respNonexistent.StatusCode {
			t.Errorf("status code difference detected: existing=%d, nonexistent=%d", respExisting.StatusCode, respNonexistent.StatusCode)
		}
		if string(bodyExisting) != string(bodyNonexistent) {
			t.Errorf("response body difference detected between existing and nonexistent accounts")
		}

		// Verify fullId is never leaked
		var resMap map[string]any
		_ = json.Unmarshal(bodyExisting, &resMap)
		if _, hasFullID := resMap["fullId"]; hasFullID {
			t.Errorf("SECURITY DEFECT: fullId must not be present in public recovery response")
		}
	})

	t.Run("PartnerRegistration_Requires_Secret", func(t *testing.T) {
		req, _ := http.NewRequest(http.MethodPost, ts.URL+"/api/patient/external-registration", strings.NewReader(`{"name":"Partner Patient","phone":"+919876543210"}`))
		req.Header.Set("Content-Type", "application/json")

		resp, err := client.Do(req)
		if err != nil {
			t.Fatalf("request failed: %v", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusUnauthorized {
			t.Errorf("expected 401 Unauthorized when missing X-Partner-Secret, got %d", resp.StatusCode)
		}
	})

	t.Run("SSRF_Protection_OCR_Endpoint", func(t *testing.T) {
		ssrfPayloads := []string{
			`{"url":"http://127.0.0.1:8080/admin"}`,
			`{"url":"http://localhost/secret"}`,
			`{"url":"http://169.254.169.254/latest/meta-data/"}`,
			`{"url":"http://[::1]:8080/admin"}`,
		}
		for _, p := range ssrfPayloads {
			resp, err := client.Post(ts.URL+"/api/ocr", "application/json", strings.NewReader(p))
			if err != nil {
				t.Fatalf("POST /api/ocr failed: %v", err)
			}
			resp.Body.Close()

			if resp.StatusCode != http.StatusBadRequest {
				t.Errorf("expected 400 Bad Request for SSRF attempt %s, got %d", p, resp.StatusCode)
			}
		}
	})

	t.Run("Maps_NearbyPlaces_Resilience", func(t *testing.T) {
		payload := `{"lat":28.6139,"lng":77.2090,"type":"hospital"}`

		// 1. Unauthenticated request must fail-closed with 401 Unauthorized
		unauthResp, err := client.Post(ts.URL+"/api/maps/nearby-places", "application/json", strings.NewReader(payload))
		if err != nil {
			t.Fatalf("POST /api/maps/nearby-places failed: %v", err)
		}
		unauthResp.Body.Close()
		if unauthResp.StatusCode != http.StatusUnauthorized {
			t.Errorf("expected 401 Unauthorized for unauthenticated nearby-places, got %d", unauthResp.StatusCode)
		}

		// 2. Authenticated Patient request succeeds (with mock/fallback places)
		patientToken, err := srv.TokenManager.GenerateToken(uuid.New().String(), "patient_smoke@heal-cancer.test", "Patient Smoke", models.RolePatient, nil)
		if err != nil {
			t.Fatalf("failed to generate patient token: %v", err)
		}

		authReq, _ := http.NewRequest(http.MethodPost, ts.URL+"/api/maps/nearby-places", strings.NewReader(payload))
		authReq.Header.Set("Content-Type", "application/json")
		authReq.Header.Set("Authorization", "Bearer "+patientToken)

		authResp, err := client.Do(authReq)
		if err != nil {
			t.Fatalf("authenticated POST /api/maps/nearby-places failed: %v", err)
		}
		defer authResp.Body.Close()

		if authResp.StatusCode == http.StatusOK {
			var body map[string]any
			if err := json.NewDecoder(authResp.Body).Decode(&body); err != nil {
				t.Fatalf("failed to decode response: %v", err)
			}
			if _, hasPlaces := body["places"]; !hasPlaces {
				t.Errorf("expected 'places' field in maps response, got %v", body)
			}
		} else if authResp.StatusCode == http.StatusInternalServerError {
			var body map[string]string
			_ = json.NewDecoder(authResp.Body).Decode(&body)
			if body["error"] != "Configuration error" {
				t.Errorf("expected 'Configuration error' on missing Maps key, got %v", body)
			}
		} else {
			t.Fatalf("unexpected status code for nearby-places: %d", authResp.StatusCode)
		}
	})

	t.Run("Upload_Unauthenticated_Rejected", func(t *testing.T) {
		resp, err := client.Post(ts.URL+"/api/patient/upload", "application/json", bytes.NewReader([]byte("{}")))
		if err != nil {
			t.Fatalf("POST /api/patient/upload failed: %v", err)
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusUnauthorized {
			t.Errorf("expected 401 Unauthorized for unauthenticated upload, got %d", resp.StatusCode)
		}
	})
}
