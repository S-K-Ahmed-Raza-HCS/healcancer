package config

import (
	"errors"
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"
)

var (
	ErrInsecureJWTSecret = errors.New("JWT_SECRET must be at least 32 characters in production")
	ErrMissingDBURL      = errors.New("DATABASE_URL is required")
	ErrExcessiveDBConns  = errors.New("MaxDBConns exceeds 1 GB VPS limit of 10 connections")
)

// Config holds runtime configuration parameters for the Go backend service.
type Config struct {
	Port                   string
	DatabaseURL            string
	JWTSecret              string
	JWTExpiry              time.Duration
	Environment            string
	AllowedOrigins         []string
	MaxDBConns             int32
	MinDBConns             int32
	PatientPartnerSecret   string
	CloudinaryCloudName    string
	CloudinaryAPIKey       string
	CloudinaryAPISecret    string
	SakhiAPIBaseURL        string
	SakhiAdminEmail        string
	SakhiAdminPassword     string
	GoogleMapsServerAPIKey string
	GeminiAPIKey           string
	GeminiModel            string
	OpenAIAPIKey           string
	OpenAIModel            string
	VisionAPIKey           string
	DiscordWebhookURL      string
}

// Load reads configuration from environment variables with safe defaults.
func Load() (*Config, error) {
	loadDotEnv()

	port := getEnv("PORT", "8080")
	dbURL := getEnv("DATABASE_URL", "postgres://postgres:postgres@127.0.0.1:5432/healcancer_test?sslmode=disable")
	jwtSecret := getEnv("JWT_SECRET", "dev_jwt_secret_healcancer_2026_local_test_key_only")
	env := getEnv("ENVIRONMENT", getEnv("APP_ENV", "development"))
	partnerSecret := getEnv("PATIENT_REGISTRATION_PARTNER_SECRET", "")

	expiryHoursStr := getEnv("JWT_EXPIRY_HOURS", "336") // 14 days default
	expiryHours, err := strconv.Atoi(expiryHoursStr)
	if err != nil {
		expiryHours = 336
	}

	defaultOrigins := "http://localhost:3000,http://127.0.0.1:3000,http://portal.localhost:3000,https://healcancersupport.com,https://www.healcancersupport.com,https://portal.healcancersupport.com"
	originsStr := getEnv("ALLOWED_ORIGINS", defaultOrigins)
	var origins []string
	for _, o := range strings.Split(originsStr, ",") {
		if trimmed := strings.TrimSpace(o); trimmed != "" {
			origins = append(origins, trimmed)
		}
	}

	geminiKey := getEnv("GEMINI_API_KEY", "")
	mapsKey := getEnv("GOOGLE_MAPS_SERVER_API_KEY", geminiKey)
	visionKey := getEnv("VISION_API_KEY", getEnv("GOOGLE_CLOUD_VISION_API_KEY", geminiKey))

	cfg := &Config{
		Port:                   port,
		DatabaseURL:            dbURL,
		JWTSecret:              jwtSecret,
		JWTExpiry:              time.Duration(expiryHours) * time.Hour,
		Environment:            env,
		AllowedOrigins:         origins,
		MaxDBConns:             10, // Max 10 connections for 1 GB VPS memory constraint
		MinDBConns:             2,
		PatientPartnerSecret:   partnerSecret,
		CloudinaryCloudName:    getEnv("CLOUDINARY_CLOUD_NAME", ""),
		CloudinaryAPIKey:       getEnv("CLOUDINARY_API_KEY", ""),
		CloudinaryAPISecret:    getEnv("CLOUDINARY_API_SECRET", ""),
		SakhiAPIBaseURL:        getEnv("SAKHI_API_BASE_URL", ""),
		SakhiAdminEmail:        getEnv("SAKHI_ADMIN_EMAIL", ""),
		SakhiAdminPassword:     getEnv("SAKHI_ADMIN_PASSWORD", ""),
		GoogleMapsServerAPIKey: mapsKey,
		GeminiAPIKey:           geminiKey,
		GeminiModel:            getEnv("GEMINI_MODEL", "gemini-2.0-flash"),
		OpenAIAPIKey:           getEnv("OPENAI_API_KEY", ""),
		OpenAIModel:            getEnv("OPENAI_MODEL", "gpt-4o-mini"),
		VisionAPIKey:           visionKey,
		DiscordWebhookURL:      getEnv("DISCORD_WEBHOOK_URL", ""),
	}

	if err := cfg.Validate(); err != nil {
		return nil, err
	}

	return cfg, nil
}

// Validate enforces security and resource governance rules.
func (c *Config) Validate() error {
	if c.DatabaseURL == "" {
		return ErrMissingDBURL
	}

	// Governance check: low-memory VPS cannot support >10 DB pool connections
	if c.MaxDBConns > 10 {
		return fmt.Errorf("%w (configured: %d)", ErrExcessiveDBConns, c.MaxDBConns)
	}

	// In production, reject weak or default JWT secrets
	if c.Environment == "production" {
		if len(c.JWTSecret) < 32 || c.JWTSecret == "dev_jwt_secret_healcancer_2026_local_test_key_only" {
			return ErrInsecureJWTSecret
		}
	}

	return nil
}

func getEnv(key, defaultVal string) string {
	if val, ok := os.LookupEnv(key); ok && val != "" {
		return val
	}
	return defaultVal
}

// loadDotEnv safely populates environment variables from root or local .env files if unset.
func loadDotEnv() {
	paths := []string{".env", "../.env", "../../.env", ".env.local", "../.env.local"}
	for _, p := range paths {
		data, err := os.ReadFile(p)
		if err != nil {
			continue
		}
		lines := strings.Split(string(data), "\n")
		for _, line := range lines {
			line = strings.TrimSpace(line)
			if line == "" || strings.HasPrefix(line, "#") {
				continue
			}
			parts := strings.SplitN(line, "=", 2)
			if len(parts) == 2 {
				k := strings.TrimSpace(parts[0])
				v := strings.TrimSpace(parts[1])
				v = strings.Trim(v, `"'`)
				if _, exists := os.LookupEnv(k); !exists {
					_ = os.Setenv(k, v)
				}
			}
		}
	}
}
