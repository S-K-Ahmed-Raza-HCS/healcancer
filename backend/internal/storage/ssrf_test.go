package storage_test

import (
	"context"
	"net/http"
	"testing"
	"time"

	"healcancer/backend/internal/storage"
)

func TestSSRF_ValidateURL(t *testing.T) {
	disallowedURLs := []string{
		"http://127.0.0.1:8080/secret",
		"http://localhost:3000/api",
		"http://sub.localhost/test",
		"http://169.254.169.254/latest/meta-data/",
		"http://10.0.0.1/admin",
		"http://192.168.1.1/router",
		"http://172.16.0.1/internal",
		"http://0.0.0.0:80/status",
		"file:///etc/passwd",
		"ftp://malicious.org/file",
		"http://metadata.google.internal/computeMetadata/v1/",
		"",
	}

	for _, u := range disallowedURLs {
		err := storage.ValidateURL(u)
		if err == nil {
			t.Errorf("expected SSRF validation error for %s, got nil", u)
		}
	}

	// Legitimate public domain
	allowedURL := "https://res.cloudinary.com/demo/image/upload/sample.jpg"
	if err := storage.ValidateURL(allowedURL); err != nil {
		t.Logf("DNS validation of public domain (network dependent): %v", err)
	}
}

func TestSSRF_SafeHTTPClientBlockedDial(t *testing.T) {
	client := storage.SafeHTTPClient(2 * time.Second)

	req, _ := http.NewRequestWithContext(context.Background(), http.MethodGet, "http://127.0.0.1:9999/test", nil)
	_, err := client.Do(req)
	if err == nil {
		t.Errorf("expected SafeHTTPClient to block dial to loopback address")
	}
}
