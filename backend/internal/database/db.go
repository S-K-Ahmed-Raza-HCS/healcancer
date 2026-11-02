package database

import (
	"context"
	"fmt"
	"log/slog"
	"os/exec"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"healcancer/backend/internal/config"
)

// DB wraps pgxpool.Pool providing managed PostgreSQL connection pooling.
type DB struct {
	Pool *pgxpool.Pool
}

func connectPool(ctx context.Context, rawURL string, maxConns, minConns int32) (*pgxpool.Pool, error) {
	poolConfig, err := pgxpool.ParseConfig(rawURL)
	if err != nil {
		return nil, fmt.Errorf("parsing database connection url: %w", err)
	}

	poolConfig.MaxConns = maxConns
	poolConfig.MinConns = minConns
	poolConfig.MaxConnIdleTime = 5 * time.Minute
	poolConfig.MaxConnLifetime = 1 * time.Hour
	poolConfig.HealthCheckPeriod = 1 * time.Minute

	pool, err := pgxpool.NewWithConfig(ctx, poolConfig)
	if err != nil {
		return nil, fmt.Errorf("creating pgx connection pool: %w", err)
	}

	pingCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()

	if err := pool.Ping(pingCtx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("database ping failed: %w", err)
	}

	return pool, nil
}

// New initializes a pgxpool connection pool tuned for low-memory VPS deployment.
func New(ctx context.Context, cfg *config.Config) (*DB, error) {
	pool, err := connectPool(ctx, cfg.DatabaseURL, cfg.MaxDBConns, cfg.MinDBConns)
	if err == nil {
		return &DB{Pool: pool}, nil
	}

	// In development, automatically discover and attempt WSL or local candidate URLs
	if cfg.Environment == "development" {
		candidates := []string{
			"postgres://postgres:postgres@127.0.0.1:5432/healcancer_test?sslmode=disable",
			"postgres://healcancer_user:local_dev_password@127.0.0.1:5432/healcancer_test?sslmode=disable",
		}

		cmd := exec.Command("wsl", "-d", "Debian", "-e", "hostname", "-I")
		if out, cmdErr := cmd.Output(); cmdErr == nil {
			fields := strings.Fields(string(out))
			if len(fields) > 0 {
				wslIP := fields[0]
				candidates = append(candidates,
					fmt.Sprintf("postgres://postgres:postgres@%s:5432/healcancer_test?sslmode=disable", wslIP),
					fmt.Sprintf("postgres://healcancer_user:local_dev_password@%s:5432/healcancer_test?sslmode=disable", wslIP),
				)
			}
		}

		for _, candidate := range candidates {
			if candidate == cfg.DatabaseURL {
				continue
			}
			fallbackPool, fallbackErr := connectPool(ctx, candidate, cfg.MaxDBConns, cfg.MinDBConns)
			if fallbackErr == nil {
				slog.Info("Connected to PostgreSQL using local development fallback", "candidate", candidate)
				return &DB{Pool: fallbackPool}, nil
			}
		}
	}

	return nil, err
}

// Close gracefully terminates all connections in the pool.
func (db *DB) Close() {
	if db.Pool != nil {
		db.Pool.Close()
	}
}
