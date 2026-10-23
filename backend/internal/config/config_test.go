package config_test

import (
	"errors"
	"testing"

	"healcancer/backend/internal/config"
)

func TestConfig_Validate(t *testing.T) {
	// 1. Valid Development Config
	devCfg := &config.Config{
		DatabaseURL: "postgres://user:pass@localhost:5432/db",
		JWTSecret:   "dev_jwt_secret_healcancer_2026_local_test_key_only",
		Environment: "development",
		MaxDBConns:  10,
	}
	if err := devCfg.Validate(); err != nil {
		t.Errorf("expected valid dev config, got: %v", err)
	}

	// 2. Production with weak JWT secret must fail
	prodWeakCfg := &config.Config{
		DatabaseURL: "postgres://user:pass@localhost:5432/db",
		JWTSecret:   "too_short",
		Environment: "production",
		MaxDBConns:  10,
	}
	if err := prodWeakCfg.Validate(); !errors.Is(err, config.ErrInsecureJWTSecret) {
		t.Errorf("expected ErrInsecureJWTSecret for short secret in production, got: %v", err)
	}

	// 3. Production with default placeholder must fail
	prodPlaceholderCfg := &config.Config{
		DatabaseURL: "postgres://user:pass@localhost:5432/db",
		JWTSecret:   "dev_jwt_secret_healcancer_2026_local_test_key_only",
		Environment: "production",
		MaxDBConns:  10,
	}
	if err := prodPlaceholderCfg.Validate(); !errors.Is(err, config.ErrInsecureJWTSecret) {
		t.Errorf("expected ErrInsecureJWTSecret for default placeholder in production, got: %v", err)
	}

	// 4. Production with strong secret (>=32 chars) passes
	prodStrongCfg := &config.Config{
		DatabaseURL: "postgres://user:pass@localhost:5432/db",
		JWTSecret:   "a_very_strong_production_secret_key_with_sufficient_entropy_64_bytes",
		Environment: "production",
		MaxDBConns:  10,
	}
	if err := prodStrongCfg.Validate(); err != nil {
		t.Errorf("expected valid prod config, got: %v", err)
	}

	// 5. Excessive DB connections (>10) violates 1 GB VPS rule
	excessiveConnsCfg := &config.Config{
		DatabaseURL: "postgres://user:pass@localhost:5432/db",
		JWTSecret:   "a_very_strong_production_secret_key_with_sufficient_entropy_64_bytes",
		Environment: "development",
		MaxDBConns:  25,
	}
	if err := excessiveConnsCfg.Validate(); !errors.Is(err, config.ErrExcessiveDBConns) {
		t.Errorf("expected ErrExcessiveDBConns for >10 connections, got: %v", err)
	}
}
