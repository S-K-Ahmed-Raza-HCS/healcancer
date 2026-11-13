package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"healcancer/backend/internal/config"
	"healcancer/backend/internal/database"
	"healcancer/backend/internal/server"
)

func main() {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo}))
	slog.SetDefault(logger)

	cfg, err := config.Load()
	if err != nil {
		logger.Error("Configuration validation error", "error", err)
		os.Exit(1)
	}
	logger.Info("Starting Heal-Cancer Go API Service",
		"env", cfg.Environment,
		"port", cfg.Port,
		"maxDbConns", cfg.MaxDBConns,
	)

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	db, err := database.New(ctx, cfg)
	if err != nil {
		logger.Error("Failed to initialize database connection", "error", err)
		os.Exit(1)
	}
	defer db.Close()

	// Apply safe additive migrations for ContactInquiry and RiskAssessment location/program fields
	if _, migErr := db.Pool.Exec(context.Background(), `
		ALTER TABLE IF EXISTS "ContactInquiry" ALTER COLUMN "email" DROP NOT NULL;
		ALTER TABLE IF EXISTS "ContactInquiry" ALTER COLUMN "whoFor" DROP NOT NULL;
		ALTER TABLE IF EXISTS "ContactInquiry" ALTER COLUMN "message" DROP NOT NULL;
		ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "country" TEXT;
		ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "state" TEXT;
		ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "lga" TEXT;
		ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "program" TEXT;
		ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "contactNotes" TEXT;
		ALTER TABLE IF EXISTS "RiskAssessment" ADD COLUMN IF NOT EXISTS "lastContactedAt" TIMESTAMP WITH TIME ZONE;
		CREATE INDEX IF NOT EXISTS idx_risk_assessment_country_state_lga ON "RiskAssessment" ("country", "state", "lga");
		CREATE INDEX IF NOT EXISTS idx_risk_assessment_program ON "RiskAssessment" ("program");
	`); migErr != nil {
		logger.Warn("Failed to execute schema relaxation migration", "error", migErr)
	}

	srv := server.New(cfg, db)

	// Graceful shutdown channel
	shutdownChan := make(chan os.Signal, 1)
	signal.Notify(shutdownChan, os.Interrupt, syscall.SIGTERM)

	go func() {
		logger.Info("HTTP server listening", "addr", ":"+cfg.Port)
		if err := srv.Start(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			logger.Error("Server error", "error", err)
			os.Exit(1)
		}
	}()

	<-shutdownChan
	logger.Info("Shutdown signal received, draining connections...")

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		logger.Error("Server shutdown failed", "error", err)
	}

	logger.Info("Server stopped cleanly")
}
