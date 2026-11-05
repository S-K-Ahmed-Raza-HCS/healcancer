package repository

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"healcancer/backend/internal/models"
)

// RegionalAssessmentsFilter defines criteria for querying regional screening assessments.
type RegionalAssessmentsFilter struct {
	Country string
	Status  *int
	Bucket  string
	Search  string
	Limit   int
	Offset  int
}

// RegionalDashboardStats contains high-level KPIs for regional coordinators.
type RegionalDashboardStats struct {
	TotalAssessments  int `json:"totalAssessments"`
	TotalNigeria      int `json:"totalNigeria"`
	TotalIndia        int `json:"totalIndia"`
	UrgentHighPending int `json:"urgentHighPending"`
	ContactedCount    int `json:"contactedCount"`
	EscalatedCount    int `json:"escalatedCount"`
	FollowUpScheduled int `json:"followUpScheduled"`
}

// ListRegionalRiskAssessments retrieves filtered risk assessments for regional coordinators.
func (r *Repository) ListRegionalRiskAssessments(ctx context.Context, filter RegionalAssessmentsFilter) ([]models.RiskAssessment, int, error) {
	var whereClauses []string
	var args []any
	argIdx := 1

	if filter.Country != "" && !strings.EqualFold(filter.Country, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`LOWER("country") = LOWER($%d)`, argIdx))
		args = append(args, filter.Country)
		argIdx++
	}

	if filter.Status != nil {
		whereClauses = append(whereClauses, fmt.Sprintf(`"status" = $%d`, argIdx))
		args = append(args, *filter.Status)
		argIdx++
	}

	if filter.Bucket != "" && !strings.EqualFold(filter.Bucket, "ALL") {
		whereClauses = append(whereClauses, fmt.Sprintf(`UPPER("bucket") = UPPER($%d)`, argIdx))
		args = append(args, filter.Bucket)
		argIdx++
	}

	if strings.TrimSpace(filter.Search) != "" {
		searchTerm := "%" + strings.TrimSpace(filter.Search) + "%"
		whereClauses = append(whereClauses, fmt.Sprintf(`("name" ILIKE $%d OR "phone" ILIKE $%d OR COALESCE("email", '') ILIKE $%d)`, argIdx, argIdx, argIdx))
		args = append(args, searchTerm)
		argIdx++
	}

	whereSQL := ""
	if len(whereClauses) > 0 {
		whereSQL = "WHERE " + strings.Join(whereClauses, " AND ")
	}

	// 1. Get total count
	countQuery := fmt.Sprintf(`SELECT COUNT(*) FROM "RiskAssessment" %s;`, whereSQL)
	var totalCount int
	if err := r.pool.QueryRow(ctx, countQuery, args...).Scan(&totalCount); err != nil {
		return nil, 0, fmt.Errorf("counting regional assessments: %w", err)
	}

	// 2. Fetch paginated rows
	limit := filter.Limit
	if limit <= 0 {
		limit = 20
	}
	offset := filter.Offset
	if offset < 0 {
		offset = 0
	}

	dataQuery := fmt.Sprintf(`
		SELECT "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds",
		       "bucket", "score", "reasons", "recommendedAction", "email", "country",
		       "contactNotes", "lastContactedAt", "status", "createdAt", "updatedAt"
		FROM "RiskAssessment"
		%s
		ORDER BY
			CASE
				WHEN "bucket" IN ('HIGH', 'URGENT', 'DANGEROUS') THEN 1
				WHEN "bucket" = 'MEDIUM' THEN 2
				WHEN "bucket" = 'LOW' THEN 3
				ELSE 4
			END ASC,
			"createdAt" DESC
		LIMIT $%d OFFSET $%d;
	`, whereSQL, argIdx, argIdx+1)

	args = append(args, limit, offset)

	rows, err := r.pool.Query(ctx, dataQuery, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("querying regional assessments: %w", err)
	}
	defer rows.Close()

	var assessments []models.RiskAssessment
	for rows.Next() {
		var ra models.RiskAssessment
		if err := rows.Scan(
			&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
			&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
			&ra.ContactNotes, &ra.LastContactedAt, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
		); err != nil {
			return nil, 0, fmt.Errorf("scanning regional risk assessment: %w", err)
		}
		assessments = append(assessments, ra)
	}

	if assessments == nil {
		assessments = []models.RiskAssessment{}
	}

	return assessments, totalCount, nil
}

// UpdateRegionalRiskAssessmentStatus updates assessment follow-up status, notes, and contact timestamp.
func (r *Repository) UpdateRegionalRiskAssessmentStatus(ctx context.Context, id string, status int, contactNotes *string, actorID string) (*models.RiskAssessment, error) {
	query := `
		UPDATE "RiskAssessment"
		SET "status" = $1,
		    "contactNotes" = COALESCE($2, "contactNotes"),
		    "lastContactedAt" = CASE WHEN $1 = 1 THEN NOW() ELSE "lastContactedAt" END,
		    "updatedAt" = NOW()
		WHERE "id" = $3
		RETURNING "id", "name", "age", "phone", "gender", "answers", "triggerQuestionIds",
		          "bucket", "score", "reasons", "recommendedAction", "email", "country",
		          "contactNotes", "lastContactedAt", "status", "createdAt", "updatedAt";
	`

	var ra models.RiskAssessment
	err := r.pool.QueryRow(ctx, query, status, contactNotes, id).Scan(
		&ra.ID, &ra.Name, &ra.Age, &ra.Phone, &ra.Gender, &ra.Answers, &ra.TriggerQuestionIDs,
		&ra.Bucket, &ra.Score, &ra.Reasons, &ra.RecommendedAction, &ra.Email, &ra.Country,
		&ra.ContactNotes, &ra.LastContactedAt, &ra.Status, &ra.CreatedAt, &ra.UpdatedAt,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("updating regional risk assessment: %w", err)
	}

	r.LogAudit("UPDATE", "RiskAssessment", ra.ID, actorID, map[string]any{
		"newStatus":     status,
		"contactNotes":  contactNotes,
		"channel":       "regional_dashboard",
	})

	return &ra, nil
}

// GetRegionalDashboardStats calculates overview KPIs for regional desks.
func (r *Repository) GetRegionalDashboardStats(ctx context.Context, countryScope string) (*RegionalDashboardStats, error) {
	var scopeSQL string
	var args []any
	if countryScope != "" && !strings.EqualFold(countryScope, "ALL") {
		scopeSQL = `WHERE LOWER("country") = LOWER($1)`
		args = append(args, countryScope)
	}

	query := fmt.Sprintf(`
		SELECT 
			COUNT(*) as total,
			COUNT(*) FILTER (WHERE LOWER("country") = 'nigeria') as total_nigeria,
			COUNT(*) FILTER (WHERE LOWER("country") = 'india') as total_india,
			COUNT(*) FILTER (WHERE "bucket" IN ('HIGH', 'URGENT', 'DANGEROUS') AND "status" = 0) as urgent_pending,
			COUNT(*) FILTER (WHERE "status" = 1) as contacted,
			COUNT(*) FILTER (WHERE "status" = 2) as escalated,
			COUNT(*) FILTER (WHERE "status" = 3) as completed
		FROM "RiskAssessment"
		%s;
	`, scopeSQL)

	var stats RegionalDashboardStats
	err := r.pool.QueryRow(ctx, query, args...).Scan(
		&stats.TotalAssessments,
		&stats.TotalNigeria,
		&stats.TotalIndia,
		&stats.UrgentHighPending,
		&stats.ContactedCount,
		&stats.EscalatedCount,
		&stats.FollowUpScheduled,
	)
	if err != nil {
		return nil, fmt.Errorf("fetching regional stats: %w", err)
	}

	return &stats, nil
}
