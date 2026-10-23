package storage

import (
	"bytes"
	"context"
	"crypto/sha1"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"
)

// UploadResult holds comprehensive metadata returned after successful file storage.
type UploadResult struct {
	SecureURL        string `json:"secure_url"`
	PublicID         string `json:"public_id"`
	OriginalFilename string `json:"original_filename,omitempty"`
	Format           string `json:"format,omitempty"`
	Bytes            int    `json:"bytes,omitempty"`
}

// Uploader defines an abstraction for uploading media and document assets.
type Uploader interface {
	Upload(ctx context.Context, data []byte, folder, filename, resourceType string) (string, error)
	UploadDetailed(ctx context.Context, data []byte, folder, filename, resourceType string) (*UploadResult, error)
	IsCloudinaryConfigured() bool
}

// Service provides asset persistence to Cloudinary or safe local fallback storage.
type Service struct {
	cloudName   string
	apiKey      string
	apiSecret   string
	uploadDir   string
	environment string
	httpClient  *http.Client
}

// NewService creates a new storage service instance.
func NewService(cloudName, apiKey, apiSecret, uploadDir, environment string) *Service {
	if uploadDir == "" {
		uploadDir = "uploads"
	}
	return &Service{
		cloudName:   cloudName,
		apiKey:      apiKey,
		apiSecret:   apiSecret,
		uploadDir:   uploadDir,
		environment: environment,
		httpClient:  &http.Client{Timeout: 30 * time.Second},
	}
}

// IsCloudinaryConfigured returns true if non-empty Cloudinary credentials are set.
func (s *Service) IsCloudinaryConfigured() bool {
	return strings.TrimSpace(s.cloudName) != "" &&
		strings.TrimSpace(s.apiKey) != "" &&
		strings.TrimSpace(s.apiSecret) != ""
}

// Upload stores a file buffer either in Cloudinary (if configured) or in safe local storage,
// returning the primary accessible URL.
func (s *Service) Upload(ctx context.Context, data []byte, folder, filename, resourceType string) (string, error) {
	result, err := s.UploadDetailed(ctx, data, folder, filename, resourceType)
	if err != nil {
		return "", err
	}
	return result.SecureURL, nil
}

// UploadDetailed stores a file and returns comprehensive storage metadata (URL, public_id, format, size).
func (s *Service) UploadDetailed(ctx context.Context, data []byte, folder, filename, resourceType string) (*UploadResult, error) {
	if resourceType == "" {
		resourceType = "auto"
	}

	if s.IsCloudinaryConfigured() {
		return s.uploadToCloudinaryDetailed(ctx, data, folder, filename, resourceType)
	}

	// Governance check: Local filesystem fallback is strictly restricted to development/test.
	// It cannot silently masquerade as a successful upload in a production-intended configuration.
	if strings.EqualFold(s.environment, "production") {
		return nil, fmt.Errorf("cloud asset storage (Cloudinary) is unconfigured in production environment; local filesystem fallback is forbidden")
	}

	// Safe local filesystem fallback
	targetDir := filepath.Join(s.uploadDir, folder)
	if err := os.MkdirAll(targetDir, 0755); err != nil {
		return nil, fmt.Errorf("creating upload directory: %w", err)
	}

	if filename == "" {
		filename = fmt.Sprintf("file_%d.bin", time.Now().UnixNano())
	}

	destPath := filepath.Join(targetDir, filename)
	if err := os.WriteFile(destPath, data, 0640); err != nil {
		return nil, fmt.Errorf("writing local file: %w", err)
	}

	// Return deterministic web-accessible path
	webPath := fmt.Sprintf("/uploads/%s/%s", strings.ReplaceAll(folder, "\\", "/"), filename)
	ext := filepath.Ext(filename)
	format := strings.TrimPrefix(ext, ".")
	publicID := folder + "/" + strings.TrimSuffix(filename, ext)

	return &UploadResult{
		SecureURL:        webPath,
		PublicID:         publicID,
		OriginalFilename: filename,
		Format:           format,
		Bytes:            len(data),
	}, nil
}

type cloudinaryResponse struct {
	SecureURL        string `json:"secure_url"`
	URL              string `json:"url"`
	PublicID         string `json:"public_id"`
	OriginalFilename string `json:"original_filename"`
	Format           string `json:"format"`
	Bytes            int    `json:"bytes"`
	Error            *struct {
		Message string `json:"message"`
	} `json:"error,omitempty"`
}

func (s *Service) uploadToCloudinaryDetailed(ctx context.Context, data []byte, folder, filename, resourceType string) (*UploadResult, error) {
	timestamp := fmt.Sprintf("%d", time.Now().Unix())
	endpoint := fmt.Sprintf("https://api.cloudinary.com/v1_1/%s/%s/upload", s.cloudName, resourceType)

	var publicID string
	if filename != "" {
		ext := filepath.Ext(filename)
		publicID = strings.TrimSuffix(filename, ext)
	}

	// Build signed parameters
	params := map[string]string{
		"timestamp": timestamp,
	}
	if folder != "" {
		params["folder"] = folder
	}
	if publicID != "" {
		params["public_id"] = publicID
	}

	// Calculate Cloudinary SHA1 signature
	var keys []string
	for k := range params {
		keys = append(keys, k)
	}
	sort.Strings(keys)

	var toSignParts []string
	for _, k := range keys {
		toSignParts = append(toSignParts, fmt.Sprintf("%s=%s", k, params[k]))
	}
	toSign := strings.Join(toSignParts, "&") + s.apiSecret
	h := sha1.New()
	h.Write([]byte(toSign))
	signature := hex.EncodeToString(h.Sum(nil))

	// Construct multipart payload
	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)

	for k, v := range params {
		_ = writer.WriteField(k, v)
	}
	_ = writer.WriteField("api_key", s.apiKey)
	_ = writer.WriteField("signature", signature)

	part, err := writer.CreateFormFile("file", filename)
	if err != nil {
		return nil, fmt.Errorf("creating form file: %w", err)
	}
	if _, err := part.Write(data); err != nil {
		return nil, fmt.Errorf("writing form file data: %w", err)
	}
	if err := writer.Close(); err != nil {
		return nil, fmt.Errorf("closing multipart writer: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, body)
	if err != nil {
		return nil, fmt.Errorf("creating cloudinary request: %w", err)
	}
	req.Header.Set("Content-Type", writer.FormDataContentType())

	res, err := s.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("executing cloudinary upload: %w", err)
	}
	defer res.Body.Close()

	respBytes, err := io.ReadAll(res.Body)
	if err != nil {
		return nil, fmt.Errorf("reading cloudinary response: %w", err)
	}

	var cResp cloudinaryResponse
	if err := json.Unmarshal(respBytes, &cResp); err != nil {
		return nil, fmt.Errorf("parsing cloudinary response: %w", err)
	}

	if cResp.Error != nil && cResp.Error.Message != "" {
		return nil, fmt.Errorf("cloudinary upload failed: %s", cResp.Error.Message)
	}

	var finalURL string
	if cResp.SecureURL != "" {
		finalURL = cResp.SecureURL
	} else if cResp.URL != "" {
		finalURL = cResp.URL
	} else {
		return nil, fmt.Errorf("cloudinary upload succeeded but returned no url")
	}

	return &UploadResult{
		SecureURL:        finalURL,
		PublicID:         cResp.PublicID,
		OriginalFilename: cResp.OriginalFilename,
		Format:           cResp.Format,
		Bytes:            cResp.Bytes,
	}, nil
}
