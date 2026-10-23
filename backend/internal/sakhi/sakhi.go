package sakhi

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"sync"
	"time"
)

// SakhiUser represents user records proxied from the Sakhi Care API.
type SakhiUser struct {
	ID        string `json:"id"`
	FullName  string `json:"fullName"`
	Email     string `json:"email"`
	Role      string `json:"role"`
	CreatedAt string `json:"createdAt"`
	UpdatedAt string `json:"updatedAt"`
}

// SakhiCalculatorData represents clinical risk and screening calculations from Sakhi Care.
type SakhiCalculatorData struct {
	ID        string         `json:"id"`
	UserID    string         `json:"userId"`
	Type      string         `json:"type"`
	Inputs    map[string]any `json:"inputs"`
	Results   map[string]any `json:"results"`
	CreatedAt string         `json:"createdAt"`
	UpdatedAt string         `json:"updatedAt"`
}

// DashboardData contains aggregated users and calculator outputs.
type DashboardData struct {
	Users          []SakhiUser           `json:"users"`
	CalculatorData []SakhiCalculatorData `json:"calculatorData"`
}

// DashboardResponse matches the original SakhiCare proxy envelope.
type DashboardResponse struct {
	Status string        `json:"status"`
	Data   DashboardData `json:"data"`
}

// Client defines the contract for fetching upstream Sakhi Care dashboard data.
type Client interface {
	FetchDashboardData(ctx context.Context) (*DashboardResponse, error)
}

// Service provides authenticated upstream access to the Sakhi Care API with token caching.
type Service struct {
	baseURL     string
	email       string
	password    string
	cachedToken string
	mu          sync.RWMutex
	httpClient  *http.Client
}

// NewService instantiates a new Sakhi service client.
func NewService(baseURL, email, password string, httpClient *http.Client) *Service {
	if httpClient == nil {
		httpClient = &http.Client{Timeout: 15 * time.Second}
	}
	return &Service{
		baseURL:    strings.TrimRight(baseURL, "/"),
		email:      email,
		password:   password,
		httpClient: httpClient,
	}
}

// HasCredentials returns true if all required configuration is present.
func (s *Service) HasCredentials() bool {
	return strings.TrimSpace(s.baseURL) != "" &&
		strings.TrimSpace(s.email) != "" &&
		strings.TrimSpace(s.password) != ""
}

// Login authenticates with the upstream Sakhi Care service and caches the access token.
func (s *Service) Login(ctx context.Context) (string, error) {
	if !s.HasCredentials() {
		return "", errors.New("missing required environment variable: SAKHI_API_BASE_URL, SAKHI_ADMIN_EMAIL, or SAKHI_ADMIN_PASSWORD")
	}

	loginURL := fmt.Sprintf("%s/v1/auth/login", s.baseURL)
	payload := map[string]string{
		"email":    s.email,
		"password": s.password,
	}
	bodyBytes, err := json.Marshal(payload)
	if err != nil {
		return "", fmt.Errorf("encoding login payload: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, loginURL, bytes.NewReader(bodyBytes))
	if err != nil {
		return "", fmt.Errorf("creating login request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return "", fmt.Errorf("executing login request: %w", err)
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", fmt.Errorf("reading login response: %w", err)
	}

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("Sakhi Care Authentication failed with status %d: %s", resp.StatusCode, string(respBody))
	}

	var jsonMap map[string]any
	if err := json.Unmarshal(respBody, &jsonMap); err != nil {
		return "", fmt.Errorf("parsing login response JSON: %w", err)
	}

	// Extract token across multiple common response structures
	token := extractToken(jsonMap)
	if token == "" {
		return "", errors.New("access token not found in Sakhi Care login response")
	}

	s.mu.Lock()
	s.cachedToken = token
	s.mu.Unlock()

	return token, nil
}

// FetchDashboardData retrieves all user and calculator data, handling automatic token refresh on 401.
func (s *Service) FetchDashboardData(ctx context.Context) (*DashboardResponse, error) {
	if !s.HasCredentials() {
		return nil, errors.New("missing required environment variable: SAKHI_API_BASE_URL, SAKHI_ADMIN_EMAIL, or SAKHI_ADMIN_PASSWORD")
	}

	s.mu.RLock()
	token := s.cachedToken
	s.mu.RUnlock()

	if token == "" {
		var err error
		token, err = s.Login(ctx)
		if err != nil {
			return nil, err
		}
	}

	data, err := s.fetchWithToken(ctx, token)
	if err != nil {
		// If 401 Unauthorized, refresh token once and retry
		if strings.Contains(err.Error(), "401") {
			token, err = s.Login(ctx)
			if err != nil {
				return nil, err
			}
			return s.fetchWithToken(ctx, token)
		}
		return nil, err
	}

	return data, nil
}

func (s *Service) fetchWithToken(ctx context.Context, token string) (*DashboardResponse, error) {
	allDataURL := fmt.Sprintf("%s/v1/users/all-data", s.baseURL)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, allDataURL, nil)
	if err != nil {
		return nil, fmt.Errorf("creating data request: %w", err)
	}
	req.Header.Set("Authorization", fmt.Sprintf("Bearer %s", token))
	req.Header.Set("Content-Type", "application/json")

	resp, err := s.httpClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("fetching dashboard data: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode == http.StatusUnauthorized {
		return nil, errors.New("unauthorized (401) returned from Sakhi Care API")
	}

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("reading dashboard data response: %w", err)
	}

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("failed to fetch data from Sakhi Care: %d %s", resp.StatusCode, string(respBody))
	}

	var raw map[string]any
	if err := json.Unmarshal(respBody, &raw); err != nil {
		return nil, fmt.Errorf("parsing dashboard response JSON: %w", err)
	}

	return normalizeDashboardData(raw), nil
}

func extractToken(m map[string]any) string {
	if val, ok := m["accessToken"].(string); ok && val != "" {
		return val
	}
	if val, ok := m["token"].(string); ok && val != "" {
		return val
	}
	if data, ok := m["data"].(map[string]any); ok {
		if val, ok := data["accessToken"].(string); ok && val != "" {
			return val
		}
		if val, ok := data["token"].(string); ok && val != "" {
			return val
		}
	}
	return ""
}

func normalizeDashboardData(raw map[string]any) *DashboardResponse {
	var rawUsers []any
	if u, ok := raw["users"].([]any); ok {
		rawUsers = u
	} else if data, ok := raw["data"].(map[string]any); ok {
		if u, ok := data["users"].([]any); ok {
			rawUsers = u
		}
	}

	var rawCalcs []any
	if c, ok := raw["calculatorData"].([]any); ok {
		rawCalcs = c
	} else if data, ok := raw["data"].(map[string]any); ok {
		if c, ok := data["calculatorData"].([]any); ok {
			rawCalcs = c
		}
	}

	nowStr := time.Now().UTC().Format(time.RFC3339)

	users := make([]SakhiUser, 0, len(rawUsers))
	for _, item := range rawUsers {
		uMap, ok := item.(map[string]any)
		if !ok {
			continue
		}
		id := getString(uMap, "id", "_id")
		fullName := getString(uMap, "fullName", "name")
		if fullName == "" {
			f := getString(uMap, "firstName")
			l := getString(uMap, "lastName")
			fullName = strings.TrimSpace(f + " " + l)
		}
		if fullName == "" {
			fullName = "N/A"
		}
		email := getString(uMap, "email")
		role := getString(uMap, "role")
		if role == "" {
			role = "USER"
		}
		createdAt := getString(uMap, "createdAt")
		if createdAt == "" {
			createdAt = nowStr
		}
		updatedAt := getString(uMap, "updatedAt")
		if updatedAt == "" {
			updatedAt = nowStr
		}

		users = append(users, SakhiUser{
			ID:        id,
			FullName:  fullName,
			Email:     email,
			Role:      role,
			CreatedAt: createdAt,
			UpdatedAt: updatedAt,
		})
	}

	calcs := make([]SakhiCalculatorData, 0, len(rawCalcs))
	for _, item := range rawCalcs {
		cMap, ok := item.(map[string]any)
		if !ok {
			continue
		}
		id := getString(cMap, "id", "_id")
		userID := getString(cMap, "userId", "user")
		calcType := getString(cMap, "type")
		if calcType == "" {
			calcType = "unknown"
		}

		inputs, _ := cMap["inputs"].(map[string]any)
		if inputs == nil {
			inputs = make(map[string]any)
		}

		results, _ := cMap["results"].(map[string]any)
		if results == nil {
			results = make(map[string]any)
		}

		createdAt := getString(cMap, "createdAt")
		if createdAt == "" {
			createdAt = nowStr
		}
		updatedAt := getString(cMap, "updatedAt")
		if updatedAt == "" {
			updatedAt = nowStr
		}

		calcs = append(calcs, SakhiCalculatorData{
			ID:        id,
			UserID:    userID,
			Type:      calcType,
			Inputs:    inputs,
			Results:   results,
			CreatedAt: createdAt,
			UpdatedAt: updatedAt,
		})
	}

	return &DashboardResponse{
		Status: "success",
		Data: DashboardData{
			Users:          users,
			CalculatorData: calcs,
		},
	}
}

func getString(m map[string]any, keys ...string) string {
	for _, k := range keys {
		if val, ok := m[k].(string); ok && val != "" {
			return val
		}
	}
	return ""
}
