package ocr

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const maxImageSizeBytes = 10 * 1024 * 1024 // 10MB maximum image size limit

var (
	ErrMissingCredentials = errors.New("missing Google Cloud Vision API Key")
	ErrInvalidImageURL    = errors.New("invalid or insecure image URL")
	ErrImageTooLarge      = errors.New("image exceeds maximum permitted size of 10MB")
)

// OCRResponse wraps the extracted text output from document OCR.
type OCRResponse struct {
	Text string `json:"text"`
}

// Client defines the contract for OCR text extraction from document images.
type Client interface {
	ExtractTextFromImage(ctx context.Context, imageURL string) (*OCRResponse, error)
}

// Service queries the Google Cloud Vision API to perform optical character recognition.
type Service struct {
	apiKey     string
	baseURL    string
	httpClient *http.Client
}

// NewService instantiates a new OCR service client.
func NewService(apiKey string, httpClient *http.Client) *Service {
	if httpClient == nil {
		httpClient = &http.Client{Timeout: 30 * time.Second}
	}
	return &Service{
		apiKey:     apiKey,
		baseURL:    "https://vision.googleapis.com/v1",
		httpClient: httpClient,
	}
}

// SetBaseURL overrides the Vision API endpoint (used for local testing).
func (s *Service) SetBaseURL(u string) {
	s.baseURL = strings.TrimRight(u, "/")
}

type visionRequest struct {
	Requests []struct {
		Image struct {
			Content string `json:"content"`
		} `json:"image"`
		Features []struct {
			Type string `json:"type"`
		} `json:"features"`
	} `json:"requests"`
}

type visionAPIResponse struct {
	Responses []struct {
		TextAnnotations []struct {
			Description string `json:"description"`
		} `json:"textAnnotations"`
		Error *struct {
			Code    int    `json:"code"`
			Message string `json:"message"`
		} `json:"error,omitempty"`
	} `json:"responses"`
	Error *struct {
		Code    int    `json:"code"`
		Message string `json:"message"`
	} `json:"error,omitempty"`
}

// ExtractTextFromImage downloads the image from a verified URL and runs Google Cloud Vision text detection.
func (s *Service) ExtractTextFromImage(ctx context.Context, imageURL string) (*OCRResponse, error) {
	trimmedURL := strings.TrimSpace(imageURL)
	if trimmedURL == "" {
		return nil, ErrInvalidImageURL
	}

	parsed, err := url.Parse(trimmedURL)
	if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") {
		return nil, ErrInvalidImageURL
	}

	if strings.TrimSpace(s.apiKey) == "" {
		return nil, ErrMissingCredentials
	}

	// 1. Fetch image with bounded size reader to avoid unbounded memory allocation
	imgReq, err := http.NewRequestWithContext(ctx, http.MethodGet, trimmedURL, nil)
	if err != nil {
		return nil, fmt.Errorf("creating image download request: %w", err)
	}

	imgResp, err := s.httpClient.Do(imgReq)
	if err != nil {
		return nil, fmt.Errorf("downloading image from URL: %w", err)
	}
	defer imgResp.Body.Close()

	if imgResp.StatusCode < 200 || imgResp.StatusCode >= 300 {
		return nil, fmt.Errorf("failed to fetch image from URL: status %d", imgResp.StatusCode)
	}

	limitReader := io.LimitReader(imgResp.Body, maxImageSizeBytes+1)
	imgBytes, err := io.ReadAll(limitReader)
	if err != nil {
		return nil, fmt.Errorf("reading image bytes: %w", err)
	}
	if len(imgBytes) > maxImageSizeBytes {
		return nil, ErrImageTooLarge
	}

	base64Content := base64.StdEncoding.EncodeToString(imgBytes)

	// 2. Build Vision API payload
	payload := visionRequest{
		Requests: []struct {
			Image struct {
				Content string `json:"content"`
			} `json:"image"`
			Features []struct {
				Type string `json:"type"`
			} `json:"features"`
		}{
			{
				Image: struct {
					Content string `json:"content"`
				}{
					Content: base64Content,
				},
				Features: []struct {
					Type string `json:"type"`
				}{
					{Type: "TEXT_DETECTION"},
				},
			},
		},
	}

	payloadBytes, err := json.Marshal(payload)
	if err != nil {
		return nil, fmt.Errorf("encoding vision request: %w", err)
	}

	visionEndpoint := fmt.Sprintf("%s/images:annotate?key=%s", s.baseURL, s.apiKey)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, visionEndpoint, bytes.NewReader(payloadBytes))
	if err != nil {
		return nil, fmt.Errorf("creating vision api request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("executing vision request: %w", err)
	}
	defer resp.Body.Close()

	respBytes, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("reading vision response body: %w", err)
	}

	var vResp visionAPIResponse
	if err := json.Unmarshal(respBytes, &vResp); err != nil {
		return nil, fmt.Errorf("parsing vision response JSON: %w", err)
	}

	if vResp.Error != nil && vResp.Error.Message != "" {
		return nil, fmt.Errorf("vision api error (%d): %s", vResp.Error.Code, vResp.Error.Message)
	}

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("vision api returned status %d: %s", resp.StatusCode, string(respBytes))
	}

	if len(vResp.Responses) == 0 {
		return &OCRResponse{Text: ""}, nil
	}

	firstResp := vResp.Responses[0]
	if firstResp.Error != nil && firstResp.Error.Message != "" {
		return nil, fmt.Errorf("vision detection error (%d): %s", firstResp.Error.Code, firstResp.Error.Message)
	}

	if len(firstResp.TextAnnotations) == 0 {
		return &OCRResponse{Text: ""}, nil
	}

	// In Google Vision, the first annotation description contains the full concatenated text
	extractedText := firstResp.TextAnnotations[0].Description
	return &OCRResponse{Text: extractedText}, nil
}
