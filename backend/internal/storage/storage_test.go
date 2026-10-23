package storage_test

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"healcancer/backend/internal/storage"
)

func TestStorage_LocalFallback(t *testing.T) {
	tempDir, err := os.MkdirTemp("", "healcancer_uploads_*")
	if err != nil {
		t.Fatalf("failed to create temp dir: %v", err)
	}
	defer os.RemoveAll(tempDir)

	svc := storage.NewService("", "", "", tempDir, "development")
	if svc.IsCloudinaryConfigured() {
		t.Errorf("expected Cloudinary to not be configured")
	}

	testData := []byte("Sample PDF Content for Prescription")
	ctx := context.Background()

	url, err := svc.Upload(ctx, testData, "prescriptions/pdf", "test-rx.pdf", "raw")
	if err != nil {
		t.Fatalf("unexpected upload error: %v", err)
	}

	if !strings.HasPrefix(url, "/uploads/prescriptions/pdf/test-rx.pdf") {
		t.Errorf("expected URL to start with /uploads/prescriptions/pdf/test-rx.pdf, got: %s", url)
	}

	// Verify local file exists on disk
	expectedPath := filepath.Join(tempDir, "prescriptions/pdf", "test-rx.pdf")
	savedBytes, err := os.ReadFile(expectedPath)
	if err != nil {
		t.Fatalf("failed to read saved file from disk: %v", err)
	}
	if string(savedBytes) != string(testData) {
		t.Errorf("expected saved file content to match test data")
	}
}

func TestStorage_ProductionRejectsLocalFallback(t *testing.T) {
	tempDir, err := os.MkdirTemp("", "healcancer_uploads_prod_*")
	if err != nil {
		t.Fatalf("failed to create temp dir: %v", err)
	}
	defer os.RemoveAll(tempDir)

	// In production, when Cloudinary is unconfigured, fallback must be rejected
	svc := storage.NewService("", "", "", tempDir, "production")
	testData := []byte("Sensitive Production Document")
	ctx := context.Background()

	url, err := svc.Upload(ctx, testData, "prescriptions/pdf", "test-rx.pdf", "raw")
	if err == nil {
		t.Fatalf("expected error when Cloudinary is unconfigured in production, got url: %s", url)
	}

	if !strings.Contains(err.Error(), "forbidden") && !strings.Contains(err.Error(), "unconfigured") {
		t.Errorf("expected rejection error mentioning unconfigured/forbidden, got: %v", err)
	}

	// Verify NO file was written to disk
	expectedPath := filepath.Join(tempDir, "prescriptions/pdf", "test-rx.pdf")
	if _, err := os.Stat(expectedPath); !os.IsNotExist(err) {
		t.Errorf("expected file to not be written to disk in production fallback rejection")
	}
}
