package repository

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"os"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	ErrNotFound        = errors.New("record not found")
	ErrConflict        = errors.New("resource conflict or unique violation")
	ErrInvalidInput    = errors.New("invalid input data")
	ErrTxRollback      = errors.New("transaction rolled back")
	ErrPatientMismatch = errors.New("patient history does not belong to specified patient")
)

// Repository provides data access methods backed by a pgx connection pool.
type Repository struct {
	pool        *pgxpool.Pool
	auditLogger *slog.Logger
}

// New creates a new repository with an initialized connection pool and audit logger.
func New(pool *pgxpool.Pool) *Repository {
	// Standard JSON structured audit logger to stderr or shared log file
	auditHandler := slog.NewJSONHandler(os.Stderr, &slog.HandlerOptions{Level: slog.LevelInfo})
	auditLogger := slog.New(auditHandler).With("component", "clinical_audit")

	return &Repository{
		pool:        pool,
		auditLogger: auditLogger,
	}
}

// WithTx executes the provided function within a database transaction.
// If fn returns an error or panics, the transaction is automatically rolled back.
func (r *Repository) WithTx(ctx context.Context, fn func(tx pgx.Tx) error) (err error) {
	tx, err := r.pool.BeginTx(ctx, pgx.TxOptions{})
	if err != nil {
		return fmt.Errorf("starting database transaction: %w", err)
	}

	defer func() {
		if p := recover(); p != nil {
			_ = tx.Rollback(ctx)
			panic(p) // re-throw panic after rollback
		} else if err != nil {
			if rbErr := tx.Rollback(ctx); rbErr != nil && !errors.Is(rbErr, pgx.ErrTxClosed) {
				err = fmt.Errorf("transaction rollback failed: %v (original error: %w)", rbErr, err)
			}
		} else {
			if commitErr := tx.Commit(ctx); commitErr != nil {
				err = fmt.Errorf("transaction commit failed: %w", commitErr)
			}
		}
	}()

	err = fn(tx)
	return err
}

// LogAudit writes a structured clinical audit entry as mandated by governance rules.
func (r *Repository) LogAudit(action, entity, recordID, actorID string, extra map[string]any) {
	attrs := []any{
		"action", action,
		"entity", entity,
		"recordId", recordID,
		"actorId", actorID,
	}
	for k, v := range extra {
		attrs = append(attrs, k, v)
	}
	r.auditLogger.Info("CLINICAL_AUDIT", attrs...)
}
