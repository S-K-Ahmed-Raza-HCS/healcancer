package ocr_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"healcancer/backend/internal/ocr"
)

func TestOCR_Validation(t *testing.T) {
	svc := ocr.NewService("fake-key", nil)
	ctx := context.Background()

	// 1. Invalid URLs
	testURLs := []string{"", "ftp://example.com/img.jpg", "not-a-url", "   "}
	for _, u := range testURLs {
		_, err := svc.ExtractTextFromImage(ctx, u)
		if err != ocr.ErrInvalidImageURL {
			t.Errorf("expected ErrInvalidImageURL for '%s', got %v", u, err)
		}
	}

	// 2. Missing credentials
	noKeySvc := ocr.NewService("", nil)
	_, err := noKeySvc.ExtractTextFromImage(ctx, "https://example.com/prescription.jpg")
	if err != ocr.ErrMissingCredentials {
		t.Errorf("expected ErrMissingCredentials, got %v", err)
	}
}

func TestOCR_SuccessfulTextDetection(t *testing.T) {
	// Mock image server
	imageServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "image/jpeg")
		_, _ = w.Write([]byte("fake-jpeg-binary-data-for-prescription"))
	}))
	defer imageServer.Close()

	// Mock Vision API server
	visionServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Query().Get("key") != "valid-vision-key" {
			http.Error(w, `{"error":{"code":403,"message":"invalid key"}}`, http.StatusForbidden)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"responses": []map[string]any{
				{
					"textAnnotations": []map[string]any{
						{
							"description": "Rx: Doxorubicin 60mg/m2 IV on Day 1\nCyclophosphamide 600mg/m2 IV on Day 1\nRepeat every 21 days for 4 cycles.",
						},
						{
							"description": "Rx:",
						},
					},
				},
			},
		})
	}))
	defer visionServer.Close()

	svc := ocr.NewService("valid-vision-key", visionServer.Client())
	svc.SetBaseURL(visionServer.URL)
	ctx := context.Background()

	resp, err := svc.ExtractTextFromImage(ctx, imageServer.URL+"/prescription.jpg")
	if err != nil {
		t.Fatalf("unexpected OCR extraction error: %v", err)
	}

	if !strings.Contains(resp.Text, "Doxorubicin") {
		t.Errorf("expected extracted text to contain 'Doxorubicin', got '%s'", resp.Text)
	}
	if !strings.Contains(resp.Text, "Cyclophosphamide") {
		t.Errorf("expected extracted text to contain 'Cyclophosphamide', got '%s'", resp.Text)
	}
}

func TestOCR_NoTextDetected(t *testing.T) {
	imageServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "image/png")
		_, _ = w.Write([]byte("blank-image-data"))
	}))
	defer imageServer.Close()

	visionServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"responses": []map[string]any{
				{
					"textAnnotations": []map[string]any{},
				},
			},
		})
	}))
	defer visionServer.Close()

	svc := ocr.NewService("valid-vision-key", visionServer.Client())
	svc.SetBaseURL(visionServer.URL)
	ctx := context.Background()

	resp, err := svc.ExtractTextFromImage(ctx, imageServer.URL+"/blank.png")
	if err != nil {
		t.Fatalf("unexpected OCR error for blank image: %v", err)
	}

	if resp.Text != "" {
		t.Errorf("expected empty string when no text detected, got '%s'", resp.Text)
	}
}

func TestOCR_ImageDownloadFailure(t *testing.T) {
	imageServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.NotFound(w, r)
	}))
	defer imageServer.Close()

	svc := ocr.NewService("valid-vision-key", nil)
	ctx := context.Background()

	_, err := svc.ExtractTextFromImage(ctx, imageServer.URL+"/not-found.jpg")
	if err == nil {
		t.Fatalf("expected error on 404 image download, got nil")
	}
	if !strings.Contains(err.Error(), "404") {
		t.Errorf("expected error message to mention 404 status, got: %v", err)
	}
}
