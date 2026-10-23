package gemini_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"healcancer/backend/internal/gemini"
)

func TestGemini_MissingCredentials(t *testing.T) {
	svc := gemini.NewService("", "", nil)
	ctx := context.Background()

	_, err := svc.AnalyzeReports(ctx, map[string]any{"patient": "sample"})
	if err != gemini.ErrMissingCredentials {
		t.Fatalf("expected ErrMissingCredentials, got %v", err)
	}

	_, err = svc.AnalyzeHistory(ctx, "Sample OCR Text")
	if err != gemini.ErrMissingCredentials {
		t.Fatalf("expected ErrMissingCredentials, got %v", err)
	}
}

func TestGemini_SuccessfulReportAnalysis(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("key") != "test-gemini-key" {
			http.Error(w, `{"error":{"code":403,"message":"invalid api key"}}`, http.StatusForbidden)
			return
		}

		mockAnalysis := map[string]any{
			"summary":      "The patient is recovering steadily with stable blood count.",
			"issues":       []string{"Mild fatigue after cycle 2"},
			"improvements": []string{"Hemoglobin levels normalizing"},
			"riskLevel":    "LOW",
			"nextSteps":    []string{"Follow-up CBC test in 2 weeks"},
			"trends": map[string]any{
				"healthScore": []float64{75, 82},
				"dates":       []string{"2026-09-01", "2026-10-01"},
			},
		}
		rawJSON, _ := json.Marshal(mockAnalysis)
		wrappedText := "```json\n" + string(rawJSON) + "\n```"

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"candidates": []map[string]any{
				{
					"content": map[string]any{
						"parts": []map[string]string{
							{"text": wrappedText},
						},
					},
				},
			},
		})
	}))
	defer ts.Close()

	svc := gemini.NewService("test-gemini-key", "gemini-2.0-flash", ts.Client())
	svc.SetBaseURL(ts.URL)
	ctx := context.Background()

	res, err := svc.AnalyzeReports(ctx, map[string]any{"name": "Patient X", "age": 45})
	if err != nil {
		t.Fatalf("unexpected report analysis error: %v", err)
	}

	if res.RiskLevel != "LOW" {
		t.Errorf("expected riskLevel LOW, got %s", res.RiskLevel)
	}
	if len(res.Issues) != 1 || res.Issues[0] != "Mild fatigue after cycle 2" {
		t.Errorf("unexpected issues: %+v", res.Issues)
	}
	if len(res.Trends.HealthScore) != 2 {
		t.Errorf("expected 2 health scores, got %d", len(res.Trends.HealthScore))
	}
}

func TestGemini_SuccessfulHistoryAnalysis(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mockExtract := map[string]any{
			"summary": "Patient completed 4 cycles of Carboplatin and Paclitaxel with partial metabolic response.",
			"drugExtracts": []map[string]any{
				{"name": "Carboplatin", "dosage": "AUC 5", "frequency": "Every 3 weeks", "duration": "4 cycles"},
			},
			"diagnosticProcedures": []map[string]any{
				{"testName": "PET-CT Whole Body", "result": "Deauville Score 3", "date": "2026-09-15"},
			},
			"surgicalRadiation": []map[string]any{},
		}
		rawJSON, _ := json.Marshal(mockExtract)

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"candidates": []map[string]any{
				{
					"content": map[string]any{
						"parts": []map[string]string{
							{"text": string(rawJSON)},
						},
					},
				},
			},
		})
	}))
	defer ts.Close()

	svc := gemini.NewService("test-gemini-key", "gemini-2.0-flash", ts.Client())
	svc.SetBaseURL(ts.URL)
	ctx := context.Background()

	res, err := svc.AnalyzeHistory(ctx, "RAW OCR REPORT TEXT: Carboplatin AUC 5 every 3 weeks...")
	if err != nil {
		t.Fatalf("unexpected history analysis error: %v", err)
	}

	if len(res.DrugExtracts) != 1 {
		t.Fatalf("expected 1 drug extract, got %d", len(res.DrugExtracts))
	}
	if res.DrugExtracts[0]["name"] != "Carboplatin" {
		t.Errorf("expected Carboplatin, got %v", res.DrugExtracts[0]["name"])
	}
	if len(res.DiagnosticProcedures) != 1 {
		t.Fatalf("expected 1 diagnostic procedure, got %d", len(res.DiagnosticProcedures))
	}
}

func TestGemini_UpstreamErrors(t *testing.T) {
	// 1. Quota exceeded (429)
	ts429 := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusTooManyRequests)
		_ = json.NewEncoder(w).Encode(map[string]any{
			"error": map[string]any{
				"code":    429,
				"message": "Resource has been exhausted (e.g. check quota).",
				"status":  "RESOURCE_EXHAUSTED",
			},
		})
	}))
	defer ts429.Close()

	svc429 := gemini.NewService("test-key", "", ts429.Client())
	svc429.SetBaseURL(ts429.URL)
	ctx := context.Background()

	_, err := svc429.AnalyzeHistory(ctx, "Sample OCR")
	if err == nil {
		t.Fatalf("expected error on 429 response, got nil")
	}
	if !strings.Contains(err.Error(), "429") && !strings.Contains(err.Error(), "exhausted") {
		t.Errorf("expected quota exhausted error, got: %v", err)
	}

	// 2. Malformed JSON candidate response
	tsBadJSON := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"candidates": []map[string]any{
				{
					"content": map[string]any{
						"parts": []map[string]string{
							{"text": "not valid json text response"},
						},
					},
				},
			},
		})
	}))
	defer tsBadJSON.Close()

	svcBadJSON := gemini.NewService("test-key", "", tsBadJSON.Client())
	svcBadJSON.SetBaseURL(tsBadJSON.URL)

	_, err = svcBadJSON.AnalyzeHistory(ctx, "Sample OCR")
	if err == nil {
		t.Fatalf("expected error on malformed candidate JSON, got nil")
	}
}

func TestGemini_SuccessfulMedicalDocumentsAnalysis(t *testing.T) {
	ts := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mockAnalysis := map[string]any{
			"drugExtracts":         []string{"Tamoxifen", "Zoledronic Acid"},
			"diagnosticProcedures": []string{"Mammography", "Bone Scan"},
			"surgicalRadiation":    []string{"Lumpectomy"},
		}
		rawJSON, _ := json.Marshal(mockAnalysis)
		wrappedText := "```json\n" + string(rawJSON) + "\n```"

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"candidates": []map[string]any{
				{
					"content": map[string]any{
						"parts": []map[string]string{
							{"text": wrappedText},
						},
					},
				},
			},
		})
	}))
	defer ts.Close()

	svc := gemini.NewService("test-key", "gemini-2.0-flash", ts.Client())
	svc.SetBaseURL(ts.URL)
	ctx := context.Background()

	res, err := svc.AnalyzeMedicalDocuments(ctx, []byte("fake-image-bytes"), "image/jpeg")
	if err != nil {
		t.Fatalf("unexpected medical documents analysis error: %v", err)
	}

	if len(res.DrugExtracts) != 2 || res.DrugExtracts[0] != "Tamoxifen" {
		t.Errorf("unexpected drugExtracts: %+v", res.DrugExtracts)
	}
	if len(res.DiagnosticProcedures) != 2 || res.DiagnosticProcedures[1] != "Bone Scan" {
		t.Errorf("unexpected diagnosticProcedures: %+v", res.DiagnosticProcedures)
	}
	if len(res.SurgicalRadiation) != 1 || res.SurgicalRadiation[0] != "Lumpectomy" {
		t.Errorf("unexpected surgicalRadiation: %+v", res.SurgicalRadiation)
	}
}
